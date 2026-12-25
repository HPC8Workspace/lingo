package th.lingotown.adventure;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ComponentName;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.net.Uri;
import android.os.*;
import android.speech.*;
import android.view.*;
import android.webkit.*;
import android.widget.FrameLayout;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import org.json.JSONArray;
import org.json.JSONObject;

public final class TownActivity extends Activity {
    private static final int MIC = 99, SAVE_FILE = 41, OPEN_FILE = 42, SPEAK = 43;
    // One byte over the game's 250 KB limit, so the game still rejects an oversized file.
    private static final int MAX_SAVE = 250001;
    private static final String HOST = "lingotown.invalid";
    private WebView game;
    private SpeechRecognizer recognizer;
    private int pending = -1, attempt, problem;
    private boolean active, allowOnline, deviceFailed, startOnResume;
    private ArrayList<String> routes = new ArrayList<>();
    private String goodRoute;
    private String outgoingSave;
    private AudioManager sound;
    private AudioFocusRequest focusRequest;
    private boolean focusHeld;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private final Runnable timeout = () -> fail(pending, "quiet", 0);
    private Runnable notReady = () -> {};

    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(0xfffff4de);
        game = new WebView(this);
        root.addView(game);
        if(Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((v,win) -> {
                // Portrait stays clear of the bars and the camera; landscape uses the whole screen.
                android.graphics.Insets inset = win.getInsets(landscape() ? WindowInsets.Type.ime() :
                    WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(inset.left,inset.top,inset.right,inset.bottom);
                return win;
            });
        }
        // Landscape: draw beside the camera cutout too, so no empty strip is left at the edge.
        if(Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(lp);
        }
        setContentView(root);
        fullScreen();
        WebSettings cfg = game.getSettings();
        cfg.setJavaScriptEnabled(true);
        cfg.setDomStorageEnabled(true);
        cfg.setMediaPlaybackRequiresUserGesture(false);
        cfg.setAllowContentAccess(false);
        cfg.setAllowFileAccess(false);
        // No setBlockNetworkLoads: it can refuse the game's own intercepted page. shouldInterceptRequest
        // below answers every request itself, so nothing reaches the network.
        cfg.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        game.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest req){return true;}
            // The bundled game is about 22 MB, too large for loadDataWithBaseURL (the page stays white).
            // It is streamed from the APK's assets instead. Every other request gets an empty 404,
            // so the game still makes no web requests and keeps its https://lingotown.invalid save origin.
            @Override public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest req){
                Uri url=req.getUrl();
                if(HOST.equals(url.getHost()) && "/index.html".equals(url.getPath())){
                    try{return new WebResourceResponse("text/html","UTF-8",getAssets().open("index.html"));}
                    catch(IOException ex){/* falls through to 404 */}
                }
                WebResourceResponse none=new WebResourceResponse("text/plain","UTF-8",new ByteArrayInputStream(new byte[0]));
                none.setStatusCodeAndReasonPhrase(404,"Not Found");
                return none;
            }
        });
        game.addJavascriptInterface(new VoiceControl(),"TownVoice");
        game.addJavascriptInterface(new SaveControl(),"TownSave");
        sound = (AudioManager)getSystemService(AUDIO_SERVICE);
        game.addJavascriptInterface(new AudioControl(),"TownAudio");
        game.addJavascriptInterface(new ClockControl(),"TownClock");
        game.loadUrl("https://"+HOST+"/index.html");
        if(Build.VERSION.SDK_INT>=33)getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0,this::back);
    }

    private boolean landscape(){
        return getResources().getConfiguration().orientation==android.content.res.Configuration.ORIENTATION_LANDSCAPE;
    }
    // Hides the status and navigation bars in landscape (a swipe from the edge shows them for a moment).
    private void fullScreen(){
        boolean full=landscape();
        if(Build.VERSION.SDK_INT>=30){
            WindowInsetsController bars=getWindow().getInsetsController();
            if(bars==null)return;
            bars.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            if(full)bars.hide(WindowInsets.Type.systemBars());else bars.show(WindowInsets.Type.systemBars());
        }else{
            getWindow().getDecorView().setSystemUiVisibility(full ? View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY |
                View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION : 0);
        }
    }
    @Override public void onConfigurationChanged(android.content.res.Configuration config){
        super.onConfigurationChanged(config);
        fullScreen();
        if(Build.VERSION.SDK_INT>=30)getWindow().getDecorView().requestApplyInsets();
    }
    @Override public void onWindowFocusChanged(boolean focus){
        super.onWindowFocusChanged(focus);
        if(focus)fullScreen();
    }

    private void back(){
        game.evaluateJavascript("typeof nativeBack==='function' && nativeBack()",value->{
            if(!"true".equals(value))moveTaskToBack(true);
        });
    }
    @Override public void onBackPressed(){back();}
    @Override protected void onResume(){
        super.onResume();active=true;game.onResume();
        game.evaluateJavascript("if(typeof appResume==='function')appResume()",null);
        if(startOnResume){startOnResume=false;next(pending,0);}
    }
    @Override protected void onPause(){
        active=false;
        if(recognizer!=null)fail(pending,"quiet",0);
        abandonFocus();
        game.evaluateJavascript("if(typeof appPause==='function')appPause()",null);
        game.onPause();super.onPause();
    }
    @Override protected void onDestroy(){
        stop();
        abandonFocus();
        game.removeJavascriptInterface("TownVoice");
        game.removeJavascriptInterface("TownSave");
        game.removeJavascriptInterface("TownAudio");
        game.removeJavascriptInterface("TownClock");
        game.destroy();super.onDestroy();
    }

    // Audio. The game never keeps audio focus. Its music and its lesson voice (Web Audio) take none, so music from
    // another app keeps playing. Only the microphone listening takes a short, transient focus (MAY_DUCK: the other
    // app is lowered, not stopped), and it is always given back when listening ends, fails, or the app is paused.
    private void takeFocus(){
        if(sound==null || focusHeld)return;
        AudioAttributes attributes=new AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_ASSISTANT)
            .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build();
        focusRequest=new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK)
            .setAudioAttributes(attributes).setWillPauseWhenDucked(false)
            .setOnAudioFocusChangeListener(change->{}).build();
        focusHeld=sound.requestAudioFocus(focusRequest)==AudioManager.AUDIOFOCUS_REQUEST_GRANTED;
    }
    private void abandonFocus(){
        if(sound!=null && focusRequest!=null)sound.abandonAudioFocusRequest(focusRequest);
        focusRequest=null;focusHeld=false;
    }
    public final class AudioControl {
        // True when another app is playing music right now. Asked once when the game starts and on every return.
        @JavascriptInterface public boolean otherMusicActive(){
            return sound!=null && sound.isMusicActive();
        }
    }

    // Real time for daily rewards. The user can change the clock but not the uptime, so the game compares the two
    // while the phone has not been restarted. Neither value needs a permission or leaves the phone.
    public final class ClockControl {
        @JavascriptInterface public double elapsed(){return SystemClock.elapsedRealtime();}
        @JavascriptInterface public int boot(){
            return android.provider.Settings.Global.getInt(getContentResolver(),android.provider.Settings.Global.BOOT_COUNT,-1);
        }
    }

    // Voice: the offline recognizer first. Every other route may send audio online, so those are used only after the
    // player agreed in the game (online=true). Phones differ: the default service can be missing, broken or without
    // English, so the routes are tried in turn: offline, Google's services, the phone's default, Google's own window.
    private static final String DEVICE="device",DEFAULT="default",WINDOW="window";
    private static final int NOT_READY=-1, NO_SERVICE=-2;
    private static final String[] GOOGLE={"com.google.android.googlequicksearchbox","com.google.android.tts"};
    private void close(){
        attempt++;
        handler.removeCallbacks(timeout);handler.removeCallbacks(notReady);
        if(recognizer!=null){
            SpeechRecognizer sr=recognizer;recognizer=null;
            try{sr.cancel();sr.destroy();}catch(RuntimeException ex){/* the service is already gone */}
        }
        abandonFocus();
    }
    private void stop(){pending=-1;startOnResume=false;close();}
    private void answer(int id,String rest){
        if(id<0 || pending!=id)return;
        stop();
        game.evaluateJavascript("voiceReply("+id+","+rest+")",null);
    }
    private void reply(int id,ArrayList<String> phrases){
        if(phrases==null || phrases.isEmpty())fail(id,"quiet",0);
        else answer(id,new JSONArray(phrases).toString());
    }
    // reason: quiet, denied, network, busy, none, service. The code is shown in the game so a report can name it.
    private void fail(int id,String reason,int code){answer(id,"[],false,'"+reason+"',"+code);}
    private void askOnline(int id){answer(id,"[],true");}
    private boolean onDevice(){
        return !deviceFailed && Build.VERSION.SDK_INT>=31 && SpeechRecognizer.isOnDeviceRecognitionAvailable(this);
    }
    private static Intent speech(boolean offline){
        Intent i=new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL,RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE,"en-US")
            .putExtra(RecognizerIntent.EXTRA_MAX_RESULTS,4);
        // Only for the offline recognizer: elsewhere it makes a phone without the English pack refuse at once.
        if(offline)i.putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE,true);
        return i;
    }
    private ArrayList<String> findRoutes(){
        ArrayList<String> found=new ArrayList<>();
        List<ResolveInfo> services=getPackageManager().queryIntentServices(new Intent(RecognitionService.SERVICE_INTERFACE),0);
        for(String name:GOOGLE)for(ResolveInfo r:services)
            if(r.serviceInfo!=null && name.equals(r.serviceInfo.packageName))
                found.add(new ComponentName(name,r.serviceInfo.name).flattenToString());
        if(SpeechRecognizer.isRecognitionAvailable(this))found.add(DEFAULT);
        if(speech(false).resolveActivity(getPackageManager())!=null)found.add(WINDOW);
        if(goodRoute!=null && found.remove(goodRoute))found.add(0,goodRoute);
        if(onDevice())found.add(0,DEVICE);
        return found;
    }
    public final class VoiceControl {
        @JavascriptInterface public void listen(int id,boolean online){
            runOnUiThread(()->{
                stop();pending=id;allowOnline=online;problem=0;
                routes=findRoutes();
                if(!active){fail(id,"busy",0);return;}
                if(routes.isEmpty()){fail(id,"none",NO_SERVICE);return;}
                if(!allowOnline && !DEVICE.equals(routes.get(0))){askOnline(id);return;}
                if(checkSelfPermission(Manifest.permission.RECORD_AUDIO)!=PackageManager.PERMISSION_GRANTED)
                    requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO},MIC);
                else next(id,0);
            });
        }
        @JavascriptInterface public void stopListening(){runOnUiThread(TownActivity.this::stop);}
        // After a refusal Android may not ask again; the player can allow the microphone on the app's settings page.
        @JavascriptInterface public void openSettings(){
            runOnUiThread(()->{
                try{startActivity(new Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS,Uri.fromParts("package",getPackageName(),null)));}
                catch(ActivityNotFoundException ex){/* nothing to open */}
            });
        }
    }
    @Override public void onRequestPermissionsResult(int code,String[] requested,int[] result){
        super.onRequestPermissionsResult(code,requested,result);
        if(code!=MIC || pending<0)return;
        if(result.length>0 && result[0]==PackageManager.PERMISSION_GRANTED){
            // The answer can arrive before the activity is back in front, and listening needs it in front.
            if(active)next(pending,0);else startOnResume=true;
        }else fail(pending,"denied",0);
    }
    private void next(int id,int code){
        if(id<0 || pending!=id)return;
        close();
        if(code!=0)problem=code;
        if(routes.isEmpty()){fail(id,reason(problem),problem);return;}
        String route=routes.remove(0);
        if(!DEVICE.equals(route) && !allowOnline){askOnline(id);return;}
        if(WINDOW.equals(route)){
            if(!launch(speech(false),SPEAK))next(id,NO_SERVICE);
            return;
        }
        begin(id,route);
    }
    private static String reason(int code){
        switch(code){
            case SpeechRecognizer.ERROR_NETWORK: case SpeechRecognizer.ERROR_NETWORK_TIMEOUT: return "network";
            case SpeechRecognizer.ERROR_AUDIO: case SpeechRecognizer.ERROR_RECOGNIZER_BUSY: return "busy";
            case SpeechRecognizer.ERROR_NO_MATCH: case SpeechRecognizer.ERROR_SPEECH_TIMEOUT: return "quiet";
            default: return "service";
        }
    }
    private void failed(int id,String route,int code){
        if(id<0 || pending!=id)return;
        String why=reason(code);
        // The service works, it only heard nothing it knows.
        if("quiet".equals(why)){fail(id,why,code);return;}
        // No internet: Google's window would need it as well.
        if("network".equals(why))routes.remove(WINDOW);
        if(DEVICE.equals(route)){
            if("busy".equals(why)){fail(id,why,code);return;}
            deviceFailed=true;          // skipped until the app is opened again
        }
        next(id,code);
    }
    private void begin(final int id,final String route){
        if(!active){fail(id,"busy",0);return;}
        final boolean device=DEVICE.equals(route);
        final int mine=attempt;
        try{
            recognizer=device && Build.VERSION.SDK_INT>=31 ? SpeechRecognizer.createOnDeviceSpeechRecognizer(this)
                : DEFAULT.equals(route) ? SpeechRecognizer.createSpeechRecognizer(this)
                : SpeechRecognizer.createSpeechRecognizer(this,ComponentName.unflattenFromString(route));
            recognizer.setRecognitionListener(new RecognitionListener(){
                public void onResults(Bundle data){
                    if(mine!=attempt)return;
                    if(!device)goodRoute=route;
                    reply(id,data.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION));
                }
                public void onError(int code){handler.post(()->{if(mine==attempt)failed(id,route,code);});}
                public void onReadyForSpeech(Bundle hints){if(mine==attempt)handler.removeCallbacks(notReady);}
                public void onBeginningOfSpeech(){if(mine==attempt)handler.removeCallbacks(notReady);}
                public void onRmsChanged(float v){}
                public void onBufferReceived(byte[] b){}
                public void onEndOfSpeech(){}
                public void onPartialResults(Bundle b){}
                public void onEvent(int type,Bundle b){}
            });
            takeFocus();
            // Some services never answer at all. Without a sign of life in 5 seconds the next route is tried.
            notReady=()->{if(mine==attempt)failed(id,route,NOT_READY);};
            handler.postDelayed(notReady,5000);
            handler.postDelayed(timeout,18000);
            recognizer.startListening(speech(device));
        }catch(RuntimeException ex){failed(id,route,NOT_READY);}
    }

    // Saves: WebView has no downloads or file inputs, so the game hands its save text to the
    // system file picker here. The picker grants access to the one file the player chooses.
    public final class SaveControl {
        @JavascriptInterface public void exportSave(String text){
            runOnUiThread(()->{
                outgoingSave=text;
                Intent i=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("application/json").putExtra(Intent.EXTRA_TITLE,"Magic-Lingo-Town-save.json");
                if(text==null || !launch(i,SAVE_FILE)){outgoingSave=null;saveDone("error");}
            });
        }
        @JavascriptInterface public void openSave(){
            runOnUiThread(()->{
                Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                if(!launch(i,OPEN_FILE))loadDone(null,"error");
            });
        }
    }
    private boolean launch(Intent i,int code){
        try{startActivityForResult(i,code);return true;}
        catch(ActivityNotFoundException ex){return false;}
    }
    @Override protected void onActivityResult(int code,int result,Intent data){
        super.onActivityResult(code,result,data);
        Uri uri=result==RESULT_OK && data!=null?data.getData():null;
        if(code==SPEAK){
            int id=pending;
            ArrayList<String> said=result==RESULT_OK && data!=null?data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS):null;
            if(said!=null && !said.isEmpty())goodRoute=WINDOW;
            // Posted so the game hears back after the activity has resumed.
            handler.post(()->reply(id,said));
        }else if(code==SAVE_FILE){
            String text=outgoingSave;outgoingSave=null;
            if(uri==null)saveDone(result==RESULT_OK?"error":"cancel");
            else saveDone(text!=null && write(uri,text)?"saved":"error");
        }else if(code==OPEN_FILE){
            if(uri==null){loadDone(null,result==RESULT_OK?"error":"cancel");return;}
            String text=read(uri);
            loadDone(text,text==null?"error":"ok");
        }
    }
    private boolean write(Uri uri,String text){
        try(OutputStream out=getContentResolver().openOutputStream(uri,"w")){
            if(out==null)return false;
            out.write(text.getBytes(StandardCharsets.UTF_8));
            return true;
        }catch(IOException|RuntimeException ex){return false;}
    }
    private String read(Uri uri){
        try(InputStream in=getContentResolver().openInputStream(uri); ByteArrayOutputStream buf=new ByteArrayOutputStream()){
            if(in==null)return null;
            byte[] chunk=new byte[8192]; int n;
            while(buf.size()<MAX_SAVE && (n=in.read(chunk))!=-1)buf.write(chunk,0,Math.min(n,MAX_SAVE-buf.size()));
            return new String(buf.toByteArray(),StandardCharsets.UTF_8);
        }catch(IOException|RuntimeException ex){return null;}
    }
    // Posted so the game hears back after the activity has resumed from the picker.
    private void saveDone(String state){
        handler.post(()->game.evaluateJavascript("typeof nativeSaveDone==='function'&&nativeSaveDone('"+state+"')",null));
    }
    private void loadDone(String text,String state){
        String value=text==null?"null":JSONObject.quote(text);
        handler.post(()->game.evaluateJavascript("typeof nativeSaveText==='function'&&nativeSaveText("+value+",'"+state+"')",null));
    }
}
