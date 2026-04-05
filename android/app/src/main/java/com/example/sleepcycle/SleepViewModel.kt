package com.example.sleepcycle

import android.app.Application
import androidx.compose.runtime.State
import androidx.compose.runtime.mutableStateOf
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import android.content.Context
import kotlinx.coroutines.launch
import java.util.Calendar

class SleepViewModel(application: Application) : AndroidViewModel(application) {

    private val sharedPrefs = application.getSharedPreferences("sleep_prefs", Context.MODE_PRIVATE)
    private val alarmScheduler = AlarmScheduler(application)
    private val soundManager = SoundManager(application)

    private val _selectedCycles = mutableStateOf(sharedPrefs.getInt("cycles", 5))
    val selectedCycles: State<Int> = _selectedCycles

    private val _selectedSound = mutableStateOf(sharedPrefs.getString("sound", "Gentle Breeze") ?: "Gentle Breeze")
    val selectedSound: State<String> = _selectedSound

    private val _isAlarmSet = mutableStateOf(sharedPrefs.getBoolean("alarm_set", false))
    val isAlarmSet: State<Boolean> = _isAlarmSet

    private val _wakeUpTime = mutableStateOf("")
    val wakeUpTime: State<String> = _wakeUpTime

    private val _alarmTimeMillis = mutableStateOf(sharedPrefs.getLong("alarm_time_millis", 0L))
    val alarmTimeMillis: State<Long> = _alarmTimeMillis

    init {
        updateWakeUpTime()
    }

    fun setCycles(cycles: Int) {
        _selectedCycles.value = cycles
        sharedPrefs.edit().putInt("cycles", cycles).apply()
        updateWakeUpTime()
    }

    fun setSound(sound: String) {
        _selectedSound.value = sound
        sharedPrefs.edit().putString("sound", sound).apply()
    }

    fun updateWakeUpTime() {
        val now = Calendar.getInstance().timeInMillis
        val wakeTime = TimeCalculator.calculateWakeUpTime(now, _selectedCycles.value)
        _wakeUpTime.value = TimeCalculator.formatTime(wakeTime)
    }

    fun toggleAlarm() {
        if (_isAlarmSet.value) {
            cancelAlarm()
        } else {
            setAlarm()
        }
    }

    private fun setAlarm() {
        val now = Calendar.getInstance().timeInMillis
        val wakeTimeMillis = TimeCalculator.calculateWakeUpTime(now, _selectedCycles.value)
        
        alarmScheduler.schedule(wakeTimeMillis, _selectedSound.value)
        
        _isAlarmSet.value = true
        _alarmTimeMillis.value = wakeTimeMillis
        
        sharedPrefs.edit().apply {
            putBoolean("alarm_set", true)
            putLong("alarm_time_millis", wakeTimeMillis)
            apply()
        }
    }

    private fun cancelAlarm() {
        alarmScheduler.cancel()
        _isAlarmSet.value = false
        _alarmTimeMillis.value = 0L
        
        sharedPrefs.edit().apply {
            putBoolean("alarm_set", false)
            putLong("alarm_time_millis", 0L)
            apply()
        }
    }

    fun previewSound() {
        soundManager.playPreview(_selectedSound.value)
    }

    fun stopPreview() {
        soundManager.stopPreview()
    }

    val availableSounds = soundManager.availableSounds
}
