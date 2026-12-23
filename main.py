
mode = 0
monitoring = True
sound_on = True
last_beep = input.running_time()
last_number_time = 0
last_accel_x = 0
last_accel_y = 0
last_accel_z = 0
motion_level = 0
motion_range = 200
motion_trigger_level = 60
alarm_armed = False
arming_until = 0
alarm_until = 0
alarm_ready = True
movement_started_at = 0
siren_active = False
last_siren_tone = 0
siren_high = True

def reset_motion_tracker():
    global last_accel_x, last_accel_y, last_accel_z, motion_level
    last_accel_x = input.acceleration(Dimension.X)
    last_accel_y = input.acceleration(Dimension.Y)
    last_accel_z = input.acceleration(Dimension.Z)
    motion_level = 0

def read_sensor():
    global last_accel_x, last_accel_y, last_accel_z, motion_level
    if mode == 0:
        return input.temperature()
    if mode == 1:
        return input.light_level()

    x = input.acceleration(Dimension.X)
    y = input.acceleration(Dimension.Y)
    z = input.acceleration(Dimension.Z)
    # Axis changes catch movement even when total strength stays near 1 g.
    movement = abs(x - last_accel_x) + abs(y - last_accel_y) + abs(z - last_accel_z)
    last_accel_x = x
    last_accel_y = y
    last_accel_z = z
    if movement > motion_range:
        movement = motion_range
    if movement > motion_level:
        motion_level = movement
    elif motion_level > 2:
        motion_level = motion_level - 2
    else:
        motion_level = 0
    return motion_level

def beep_interval(value):
    if mode == 0:
        if value <= 15:
            return 1000
        if value <= 20:
            return 1000 - (value - 15) * 100
        if value <= 25:
            return 500 - (value - 20) * 60
        return 200
    if mode == 1:
        return 1000 - value * 800 // 255

    return 1000

def run_motion_alarm(value):
    global alarm_ready, alarm_until, movement_started_at, siren_active, last_siren_tone, siren_high
    if not alarm_armed:
        return

    now = input.running_time()
    if now < arming_until:
        reset_motion_tracker()
        movement_started_at = 0
        return

    if now >= alarm_until and value < motion_trigger_level:
        alarm_ready = True
        movement_started_at = 0
    if now >= alarm_until and value >= motion_trigger_level and alarm_ready:
        if movement_started_at == 0:
            movement_started_at = now
        elif now - movement_started_at >= 1000:
            alarm_until = now + 6000
            alarm_ready = False
            movement_started_at = 0
            last_siren_tone = now - 250

    if now < alarm_until:
        if now - last_siren_tone >= 250:
            last_siren_tone = now
            if siren_high:
                music.play_tone(880, 180)
            else:
                music.play_tone(660, 180)
            siren_high = not siren_high
            siren_active = True
    elif siren_active:
        music.stop_all_sounds()
        siren_active = False

def on_button_pressed_ab():
    global mode, monitoring, last_beep, last_number_time, alarm_armed, arming_until, alarm_until, alarm_ready, movement_started_at, siren_active
    mode = (mode + 1) % 3
    monitoring = True
    last_beep = input.running_time()
    last_number_time = 0
    alarm_armed = False
    arming_until = 0
    alarm_until = 0
    alarm_ready = True
    movement_started_at = 0
    siren_active = False
    music.stop_all_sounds()
    basic.clear_screen()
    if mode == 2:
        reset_motion_tracker()

input.on_button_pressed(Button.AB, on_button_pressed_ab)

def on_button_pressed_a():
    global monitoring, last_beep, last_number_time, alarm_armed, arming_until, alarm_until, alarm_ready, movement_started_at, siren_active, last_siren_tone, siren_high
    if mode == 2:
        if not alarm_armed:
            reset_motion_tracker()
            music.play_tone(880, 80)
            basic.pause(100)
            music.play_tone(880, 80)
            alarm_armed = True
            arming_until = input.running_time() + 2000
            alarm_until = 0
            alarm_ready = True
            movement_started_at = 0
            siren_active = False
            last_siren_tone = 0
            siren_high = True
        return

    monitoring = not monitoring
    last_beep = input.running_time()
    last_number_time = 0
    if not monitoring:
        music.stop_all_sounds()
        basic.show_string("OFF")
    else:
        basic.show_string("ON")

input.on_button_pressed(Button.A, on_button_pressed_a)

def on_button_pressed_b():
    global sound_on, last_beep, last_number_time, alarm_armed, arming_until, alarm_until, alarm_ready, movement_started_at, siren_active
    if mode == 2:
        if alarm_armed:
            alarm_armed = False
            arming_until = 0
            alarm_until = 0
            alarm_ready = True
            movement_started_at = 0
            siren_active = False
            music.stop_all_sounds()
            basic.show_string("OFF")
        return

    sound_on = not sound_on
    last_beep = input.running_time()
    last_number_time = 0
    if not sound_on:
        music.stop_all_sounds()
    if sound_on:
        basic.show_string("SOUND")
    else:
        basic.show_string("NUMBER")

input.on_button_pressed(Button.B, on_button_pressed_b)

while True:
    if monitoring:
        value = read_sensor()

        if mode == 2:
            run_motion_alarm(value)
        else:
            if mode == 1:
                display_interval = 1600
                display_value = value * 9 // 255
            else:
                display_interval = 800
                display_value = value

            if not sound_on and input.running_time() - last_number_time >= display_interval:
                basic.show_number(display_value, 100)
                last_number_time = input.running_time()

            interval = beep_interval(value)
            if sound_on and input.running_time() - last_beep >= interval:
                music.play_tone(880, 45)
                last_beep = input.running_time()

    basic.pause(20)
