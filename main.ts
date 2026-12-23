let value: number;
let display_interval: number;
let display_value: number;
let interval: number;
let mode = 0
let monitoring = true
let sound_on = true
let last_beep = input.runningTime()
let last_number_time = 0
let last_accel_x = 0
let last_accel_y = 0
let last_accel_z = 0
let motion_level = 0
let motion_range = 200
let motion_trigger_level = 60
let alarm_armed = false
let arming_until = 0
let alarm_until = 0
let alarm_ready = true
let movement_started_at = 0
let siren_active = false
let last_siren_tone = 0
let siren_high = true
function reset_motion_tracker() {
    
    last_accel_x = input.acceleration(Dimension.X)
    last_accel_y = input.acceleration(Dimension.Y)
    last_accel_z = input.acceleration(Dimension.Z)
    motion_level = 0
}

function read_sensor(): number {
    
    if (mode == 0) {
        return input.temperature()
    }
    
    if (mode == 1) {
        return input.lightLevel()
    }
    
    let x = input.acceleration(Dimension.X)
    let y = input.acceleration(Dimension.Y)
    let z = input.acceleration(Dimension.Z)
    //  Axis changes catch movement even when total strength stays near 1 g.
    let movement = Math.abs(x - last_accel_x) + Math.abs(y - last_accel_y) + Math.abs(z - last_accel_z)
    last_accel_x = x
    last_accel_y = y
    last_accel_z = z
    if (movement > motion_range) {
        movement = motion_range
    }
    
    if (movement > motion_level) {
        motion_level = movement
    } else if (motion_level > 2) {
        motion_level = motion_level - 2
    } else {
        motion_level = 0
    }
    
    return motion_level
}

function beep_interval(value: number): number {
    if (mode == 0) {
        if (value <= 15) {
            return 1000
        }
        
        if (value <= 20) {
            return 1000 - (value - 15) * 100
        }
        
        if (value <= 25) {
            return 500 - (value - 20) * 60
        }
        
        return 200
    }
    
    if (mode == 1) {
        return 1000 - Math.idiv(value * 800, 255)
    }
    
    return 1000
}

function run_motion_alarm(value: number) {
    
    if (!alarm_armed) {
        return
    }
    
    let now = input.runningTime()
    if (now < arming_until) {
        reset_motion_tracker()
        movement_started_at = 0
        return
    }
    
    if (now >= alarm_until && value < motion_trigger_level) {
        alarm_ready = true
        movement_started_at = 0
    }
    
    if (now >= alarm_until && value >= motion_trigger_level && alarm_ready) {
        if (movement_started_at == 0) {
            movement_started_at = now
        } else if (now - movement_started_at >= 1000) {
            alarm_until = now + 6000
            alarm_ready = false
            movement_started_at = 0
            last_siren_tone = now - 250
        }
        
    }
    
    if (now < alarm_until) {
        if (now - last_siren_tone >= 250) {
            last_siren_tone = now
            if (siren_high) {
                music.playTone(880, 180)
            } else {
                music.playTone(660, 180)
            }
            
            siren_high = !siren_high
            siren_active = true
        }
        
    } else if (siren_active) {
        music.stopAllSounds()
        siren_active = false
    }
    
}

input.onButtonPressed(Button.AB, function on_button_pressed_ab() {
    
    mode = (mode + 1) % 3
    monitoring = true
    last_beep = input.runningTime()
    last_number_time = 0
    alarm_armed = false
    arming_until = 0
    alarm_until = 0
    alarm_ready = true
    movement_started_at = 0
    siren_active = false
    music.stopAllSounds()
    basic.clearScreen()
    if (mode == 2) {
        reset_motion_tracker()
    }
    
})
input.onButtonPressed(Button.A, function on_button_pressed_a() {
    
    if (mode == 2) {
        if (!alarm_armed) {
            reset_motion_tracker()
            music.playTone(880, 80)
            basic.pause(100)
            music.playTone(880, 80)
            alarm_armed = true
            arming_until = input.runningTime() + 2000
            alarm_until = 0
            alarm_ready = true
            movement_started_at = 0
            siren_active = false
            last_siren_tone = 0
            siren_high = true
        }
        
        return
    }
    
    monitoring = !monitoring
    last_beep = input.runningTime()
    last_number_time = 0
    if (!monitoring) {
        music.stopAllSounds()
        basic.showString("OFF")
    } else {
        basic.showString("ON")
    }
    
})
input.onButtonPressed(Button.B, function on_button_pressed_b() {
    
    if (mode == 2) {
        if (alarm_armed) {
            alarm_armed = false
            arming_until = 0
            alarm_until = 0
            alarm_ready = true
            movement_started_at = 0
            siren_active = false
            music.stopAllSounds()
            basic.showString("OFF")
        }
        
        return
    }
    
    sound_on = !sound_on
    last_beep = input.runningTime()
    last_number_time = 0
    if (!sound_on) {
        music.stopAllSounds()
    }
    
    if (sound_on) {
        basic.showString("SOUND")
    } else {
        basic.showString("NUMBER")
    }
    
})
while (true) {
    if (monitoring) {
        value = read_sensor()
        if (mode == 2) {
            run_motion_alarm(value)
        } else {
            if (mode == 1) {
                display_interval = 1600
                display_value = Math.idiv(value * 9, 255)
            } else {
                display_interval = 800
                display_value = value
            }
            
            if (!sound_on && input.runningTime() - last_number_time >= display_interval) {
                basic.showNumber(display_value, 100)
                last_number_time = input.runningTime()
            }
            
            interval = beep_interval(value)
            if (sound_on && input.runningTime() - last_beep >= interval) {
                music.playTone(880, 45)
                last_beep = input.runningTime()
            }
            
        }
        
    }
    
    basic.pause(20)
}
