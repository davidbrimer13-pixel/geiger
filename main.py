
monitoring = True
sound_on = True
warning = False
last_beep = input.running_time()

def on_button_pressed_a():
    global monitoring, warning
    monitoring = not monitoring
    warning = False
    if not monitoring:
        music.stop_all_sounds()
        basic.show_icon(IconNames.NO)
    else:
        basic.show_icon(IconNames.YES)

input.on_button_pressed(Button.A, on_button_pressed_a)

def on_button_pressed_b():
    global sound_on
    sound_on = not sound_on
    if not sound_on:
        music.stop_all_sounds()

input.on_button_pressed(Button.B, on_button_pressed_b)

while True:
    if monitoring:
        temp = input.temperature()

        if temp > 30:
            if not warning:
                basic.show_string("EVACUATE")
                warning = True
                basic.show_icon(IconNames.NO)
        else:
            warning = False

        interval = max(120, 1800 - temp * 45)
        if sound_on and input.running_time() - last_beep >= interval:
            music.play_tone(880, 45)
            last_beep = input.running_time()

    basic.pause(20)
