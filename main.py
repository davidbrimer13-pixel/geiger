
mode = 0
monitoring = True
sound_on = True
last_beep = input.running_time()
last_number_time = 0
last_accel_x = 0
last_accel_y = 0
last_accel_z = 0
motion_level = 0

def mode_name():
    if mode == 0:
        return "HEAT"
    if mode == 1:
        return "LIGHT"
    return "ACCEL"

def show_status():
    if monitoring:
        state = "ON"
    else:
        state = "OFF"
    basic.show_string(mode_name() + " " + state)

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
    if movement > 50:
        movement = 50
    if movement > motion_level:
        motion_level = movement
    elif motion_level > 0:
        motion_level = motion_level - 1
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

    return 1000 - value * 800 // 50

def on_button_pressed_ab():
    global mode, monitoring, last_beep, last_number_time
    mode = (mode + 1) % 3
    monitoring = True
    last_beep = input.running_time()
    last_number_time = 0
    music.stop_all_sounds()
    if mode == 2:
        reset_motion_tracker()
    show_status()

input.on_button_pressed(Button.AB, on_button_pressed_ab)

def on_button_pressed_a():
    global monitoring, last_beep, last_number_time
    monitoring = not monitoring
    last_beep = input.running_time()
    last_number_time = 0
    if not monitoring:
        music.stop_all_sounds()
    elif mode == 2:
        reset_motion_tracker()
    show_status()

input.on_button_pressed(Button.A, on_button_pressed_a)

def on_button_pressed_b():
    global sound_on, last_beep, last_number_time
    sound_on = not sound_on
    last_beep = input.running_time()
    last_number_time = 0
    if not sound_on:
        music.stop_all_sounds()
    if sound_on:
        basic.show_string("SOUND")
    else:
        basic.show_string("NUM")

input.on_button_pressed(Button.B, on_button_pressed_b)

while True:
    if monitoring:
        value = read_sensor()

        if mode == 1:
            display_interval = 1600
            display_value = value * 9 // 255
        elif mode == 2:
            display_interval = 800
            display_value = value * 9 // 50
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
