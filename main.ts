let temp: number;
let interval: number;
let monitoring = true
let sound_on = true
let warning = false
let last_beep = input.runningTime()
let last_displayed_temp = null
input.onButtonPressed(Button.A, function on_button_pressed_a() {
    
    monitoring = !monitoring
    warning = false
    last_displayed_temp = null
    if (!monitoring) {
        music.stopAllSounds()
        basic.showIcon(IconNames.No)
    } else {
        basic.showIcon(IconNames.Yes)
    }
    
})
input.onButtonPressed(Button.B, function on_button_pressed_b() {
    
    sound_on = !sound_on
    if (!sound_on) {
        music.stopAllSounds()
    }
    
})
while (true) {
    if (monitoring) {
        temp = input.temperature()
        if (temp > 30) {
            if (!warning) {
                basic.showString("EVACUATE")
                warning = true
                basic.showIcon(IconNames.No)
            }
            
            last_displayed_temp = null
        } else {
            warning = false
            if (temp != last_displayed_temp) {
                basic.showNumber(temp)
                last_displayed_temp = temp
            }
            
        }
        
        interval = Math.max(120, 1800 - temp * 45)
        if (sound_on && input.runningTime() - last_beep >= interval) {
            music.playTone(880, 45)
            last_beep = input.runningTime()
        }
        
    }
    
    basic.pause(20)
}
