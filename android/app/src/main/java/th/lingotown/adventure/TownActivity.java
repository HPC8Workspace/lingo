package th.lingotown.adventure;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.*;
import android.speech.*;
import android.view.*;
import android.webkit.*;
import android.widget.FrameLayout;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import org.json.JSONArray;

public final class TownActivity extends Activity {
    private WebView game;
    private SpeechRecognizer recognizer;
    private int pending = -1;
    private boolean active;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private final Runnable timeout = () -> reply(pending, null);

    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(0xfffff4de);
        game = new WebView(this);
        root.addView(game);
        if(Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((v,win) -> {
                android.graphics.Insets inset = win.getInsets(WindowInsets.Type.systemBars() |
                    WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(inset.left,inset.top,inset.right,inset.bottom);
                return win;
            });
        }
        setContentView(root);
        WebSettings cfg = game.getSettings();
        cfg.setJavaScriptEnabled(true);
        cfg.setDomStorageEnabled(true);
        cfg.setMediaPlaybackRequiresUserGesture(false);
        cfg.setAllowContentAccess(false);
        cfg.setAllowFileAccess(false);
        cfg.setBlockNetworkLoads(true);
        cfg.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        game.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest req){return true;}
        });
        game.addJavascriptInterface(new VoiceControl(),"TownVoice");
        try(InputStream input=getAssets().open("index.html"); ByteArrayOutputStream output=new ByteArrayOutputStream()){
            byte[] buf=new byte[32768]; int n;
            while((n=input.read(buf))!=-1)output.write(buf,0,n);
            // Local storage origin only. No web requests or remote game code.
            game.loadDataWithBaseURL("https://lingotown.invalid/", output.toString("UTF-8"), "text/html","UTF-8",null);
        }catch(IOException ex){throw new IllegalStateException("Missing bundled game",ex);}
        if(Build.VERSION.SDK_INT>=33)getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0,this::back);
    }

    private void back(){
        game.evaluateJavascript("typeof nativeBack==='function' && nativeBack()",value->{
            if(!"true".equals(value))moveTaskToBack(true);
        });
    }
    @Override public void onBackPressed(){back();}
    @Override protected void onResume(){super.onResume();active=true;game.onResume();}
    @Override protected void onPause(){
        active=false;
        if(recognizer!=null)reply(pending,null);
        game.evaluateJavascript("if(typeof audio!=='undefined')audio.pause()",null);
        game.onPause();super.onPause();
    }
    @Override protected void onDestroy(){stop();game.removeJavascriptInterface("TownVoice");game.destroy();super.onDestroy();}
    private void stop(){
        pending=-1;handler.removeCallbacks(timeout);
        if(recognizer!=null){SpeechRecognizer sr=recognizer;recognizer=null;sr.cancel();sr.destroy();}
    }
    private void reply(int id,ArrayList<String> phrases){
        if(id<0 || pending!=id)return;
        stop();
        String words=phrases==null?"[]":new JSONArray(phrases).toString();
        game.evaluateJavascript("voiceReply("+id+","+words+")",null);
    }
    public final class VoiceControl {
        @JavascriptInterface public void listen(int id){
            runOnUiThread(()->{
                stop();pending=id;
                if(!active || Build.VERSION.SDK_INT<31 || !SpeechRecognizer.isOnDeviceRecognitionAvailable(TownActivity.this)){
                    reply(id,null);return;
                }
                if(checkSelfPermission(Manifest.permission.RECORD_AUDIO)!=PackageManager.PERMISSION_GRANTED)
                    requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO},99);
                else startVoice(id);
            });
        }
        @JavascriptInterface public void stopListening(){runOnUiThread(TownActivity.this::stop);}
    }
    @Override public void onRequestPermissionsResult(int code,String[] requested,int[] result){
        super.onRequestPermissionsResult(code,requested,result);
        if(code!=99 || pending<0)return;
        if(result.length>0 && result[0]==PackageManager.PERMISSION_GRANTED)
            handler.post(()->{if(pending>=0)startVoice(pending);});
        else reply(pending,null);
    }
    private void startVoice(final int id){
        if(Build.VERSION.SDK_INT<31 || !active){reply(id,null);return;}
        try{
            recognizer=SpeechRecognizer.createOnDeviceSpeechRecognizer(this);
            recognizer.setRecognitionListener(new RecognitionListener(){
                public void onResults(Bundle data){reply(id,data.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION));}
                public void onError(int code){reply(id,null);}
                public void onReadyForSpeech(Bundle hints){}
                public void onBeginningOfSpeech(){}
                public void onRmsChanged(float v){}
                public void onBufferReceived(byte[] b){}
                public void onEndOfSpeech(){}
                public void onPartialResults(Bundle b){}
                public void onEvent(int type,Bundle b){}
            });
            Intent i=new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL,RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE,"en-US")
                .putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE,true)
                .putExtra(RecognizerIntent.EXTRA_MAX_RESULTS,4);
            handler.postDelayed(timeout,18000);recognizer.startListening(i);
        }catch(RuntimeException ex){reply(id,null);}
    }
}
