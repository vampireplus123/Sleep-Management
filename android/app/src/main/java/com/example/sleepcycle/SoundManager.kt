package com.example.sleepcycle

import android.content.Context
import android.media.MediaPlayer
import android.provider.Settings

class SoundManager(private val context: Context) {
    private var mediaPlayer: MediaPlayer? = null

    val availableSounds = listOf("Gentle Breeze", "Morning Birds", "Digital Beep", "Zen Garden")

    fun playPreview(soundName: String) {
        stopPreview()
        
        // In a real app, these would be raw resources (R.raw.gentle_breeze, etc.)
        // For this example, we'll use the default alarm sound for all
        mediaPlayer = MediaPlayer.create(context, Settings.System.DEFAULT_ALARM_ALERT_URI)
        mediaPlayer?.start()
    }

    fun stopPreview() {
        mediaPlayer?.stop()
        mediaPlayer?.release()
        mediaPlayer = null
    }
}
