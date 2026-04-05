package com.example.sleepcycle

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.util.Log
import android.widget.Toast

class AlarmReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context?, intent: Intent?) {
        val soundName = intent?.getStringExtra("EXTRA_SOUND") ?: "Default"
        Log.d("AlarmReceiver", "Alarm Received! Sound: $soundName")
        
        context?.let {
            Toast.makeText(it, "Wake Up! Sleep Cycle Complete.", Toast.LENGTH_LONG).show()
            
            // In a real app, we would start a service to play the alarm sound continuously
            // and show a full-screen intent or notification.
            val soundManager = SoundManager(it)
            soundManager.playPreview(soundName)
        }
    }
}
