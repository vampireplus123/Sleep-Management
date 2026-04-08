import Foundation
import SwiftUI
import AVFoundation

class SleepViewModel: ObservableObject {
    // Use @Published for UI updates and manual UserDefaults for persistence
    @Published var cycles: Int {
        didSet { UserDefaults.standard.set(cycles, forKey: "selectedCycles") }
    }
    @Published var selectedSound: String {
        didSet { UserDefaults.standard.set(selectedSound, forKey: "selectedSound") }
    }
    @Published var isAlarmSet: Bool {
        didSet { UserDefaults.standard.set(isAlarmSet, forKey: "isAlarmSet") }
    }
    
    @Published var wakeUpTime: String = ""
    @Published var currentTime: Date = Date()
    @Published var isPreviewing: Bool = false
    
    private var audioPlayer: AVAudioPlayer?
    let sounds = ["Gentle Breeze", "Morning Birds", "Digital Beep", "Zen Garden"]
    
    init() {
        // Load initial values from UserDefaults
        self.cycles = UserDefaults.standard.integer(forKey: "selectedCycles") == 0 ? 5 : UserDefaults.standard.integer(forKey: "selectedCycles")
        self.selectedSound = UserDefaults.standard.string(forKey: "selectedSound") ?? "Gentle Breeze"
        self.isAlarmSet = UserDefaults.standard.bool(forKey: "isAlarmSet")
        
        updateWakeUpTime()
    }
    
    func updateWakeUpTime() {
        let calendar = Calendar.current
        if let wakeDate = calendar.date(byAdding: .minute, value: cycles * 90, to: Date()) {
            let formatter = DateFormatter()
            formatter.dateFormat = "HH:mm"
            wakeUpTime = formatter.string(from: wakeDate)
        }
    }
    
    func toggleAlarm() {
        if isAlarmSet {
            cancelAlarm()
        } else {
            setAlarm()
        }
    }
    
    func previewSound() {
        stopPreview()
        isPreviewing = true
        
        // Play a system alert sound for preview
        let systemSoundID: SystemSoundID = 1007 
        AudioServicesPlaySystemSound(systemSoundID)
        
        DispatchQueue.main.asyncAfter(deadline: .now() + 2) {
            self.isPreviewing = false
        }
    }
    
    func stopPreview() {
        audioPlayer?.stop()
        isPreviewing = false
    }
    
    private func setAlarm() {
        let calendar = Calendar.current
        guard let wakeDate = calendar.date(byAdding: .minute, value: cycles * 90, to: Date()) else { return }
        
        NotificationManager.shared.scheduleNotification(at: wakeDate, soundName: selectedSound)
        isAlarmSet = true
    }
    
    private func cancelAlarm() {
        NotificationManager.shared.cancelNotification()
        isAlarmSet = false
    }
}
