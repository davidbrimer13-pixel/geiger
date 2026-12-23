
from microbit import *
import music

monitoring = True
sound_on = True
warning = False
last_beep = running_time()
last_displayed_temp = None

while True:
    if button_a.was_pressed():
        monitoring = not monitoring
        warning = False
        last_displayed_temp = None
        if not monitoring:
            music.stop()
            display.show(Image.NO)
        else:
            display.show(Image.YES)

    if button_b.was_pressed():
        sound_on = not sound_on
        if not sound_on:
            music.stop()

    if monitoring:
        temp = temperature()

        if temp > 30:
            if not warning:
                display.scroll("EVACUATE")
                warning = True
            display.show(Image.NO)
            last_displayed_temp = None
        else:
            warning = False
            if temp != last_displayed_temp:
                display.show(str(temp))
                last_displayed_temp = temp

        interval = max(120, 1800 - temp * 45)
        if sound_on and running_time() - last_beep >= interval:
            music.pitch(880, 45)
            last_beep = running_time()

    sleep(20)
