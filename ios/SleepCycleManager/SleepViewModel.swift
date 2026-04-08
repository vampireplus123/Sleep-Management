import Foundation
import SwiftUI
import AVFoundation

class SleepViewModel: ObservableObject {
    @AppStorage("selectedCycles") var cycles: Int = 5
    @AppStorage("selectedSound") var selectedSound: String = "Gentle Breeze"
    @AppStorage("isAlarmSet") var isAlarmSet: Bool = false
    
    @Published var wakeUpTime: String = ""
    @Published var currentTime: Date = Date()
    @Published var isPreviewing: Bool = false
    
    private var audioPlayer: AVAudioPlayer?
    let sounds = ["Gentle Breeze", "Morning Birds", "Digital Beep", "Zen Garden"]
    
    init() {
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
        
        // In a real iOS app, you'd play a bundled resource
        // For this demo, we'll use a system sound or a synthesized beep
        let systemSoundID: SystemSoundID = 1007 // Alert sound
        AudioServicesPlaySystemSound(systemSoundID)
        
        // Simulate preview duration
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
