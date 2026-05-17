from sikuli import *
import os

# Base URL and user input for constructing the video URL
base_url = "https://s3embtaku.pro/videos/"
user_input = "one-piece-dub"

# File path to store the extracted download links
output_file = os.path.join(getBundlePath(), "anime_download_links.txt")
skipped_file = os.path.join(getBundlePath(), "skipped_anime_list.txt")

# Define regions: one for the download area and another for the three dots button
download_area_region = Region(200,200,600,400)  # Region that covers active downloads
three_dots_button_region = Region(950,181,172,154)  # Region around three dots button
cancel_button_region = Region(835,261,271,95)  # Region for copy, pause, cancel
download_button_region = Region(659,548,64,170)
pause_button_region = Region(865,210,156,61)
copy_button_region = Region(910,194,68,95)
# Open Chrome browser only once for all episodes


# Loop through episode numbers
for episode_number in range(955, 1097):  # Adjust the range for the number of episodes
    success = False  # Flag to track overall success for the episode
    App.open("C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe")  # Adjust this path if needed
    wait(3)  # Wait for Chrome to open
    App.focus("C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe") 
    # Construct the URL for each episode
    url = base_url + user_input + "-episode-" + str(episode_number)

    # Open a new tab, paste the URL, and press Enter
    type("t", Key.CTRL)  # Open a new tab
    wait(1)
    paste(url)  # Paste the URL into the address bar
    type(Key.ENTER)  # Press Enter to navigate

    try:
        # Locate and click the Play button
        play_button = "video_play_button.png"
        if download_area_region.exists(play_button, 120):
            # Ensure the play button is found within 30 seconds
            
            # Scroll down slightly (especially for modern webpages) before clicking
            for i in range(3):  # Adjust the number of scrolls based on your webpage layout
                hover(Location(300, 300))  # Adjust hover location if needed
                type(Key.DOWN)  # Simulate DOWN key press for scrolling
                wait(1)
           
            click(download_area_region.find(play_button))
            wait(2)
            type(Key.SPACE)
        else:
            print("Play button not found. Skipping to next episode.")
            continue

        # Locate and click the Download button
        download_button = "download_button.png"
        if download_button_region.exists(download_button, 120):
            click(download_button_region.find(download_button))

            # Locate and click the 720p Download button
            download_720p_button = "720p_download_button.png"
            if exists(download_720p_button, 120):
                click(download_720p_button)

            # Open Downloads page in Chrome (shortcut CTRL + J)
            type("j", Key.CTRL)  # Shortcut to open the Downloads tab

            # Locate and click the three dots button within the three dots region
            three_dots_button = "three_dots_button.png"
            if three_dots_button_region.exists(three_dots_button, 120):
                click(three_dots_button_region.find(three_dots_button))
                wait(1)

                # Pause the download (if the Pause button exists)
                pause_button = "pause_button.png"
                if pause_button_region.exists(pause_button, 120):
                    click(pause_button_region.find(pause_button))
                    wait(1)

                # Copy the download link
                copy_button = "copy_button.png"
                if copy_button_region.exists(copy_button, 120):
                    click(copy_button_region.find(copy_button))
                    wait(1)

                    # Get the copied link using App.getClipboard()
                    download_link = App.getClipboard()  # Use Sikuli's App.getClipboard() to get the clipboard content
                    print("Extracted link for Episode {}: {}".format(episode_number, download_link))

                    # Save the download link in a file
                    with open(output_file, "a") as f:
                        f.write("Episode {}: {}\n".format(episode_number, download_link))
                    success = True  # Mark as successful
                    
                    if three_dots_button_region.exists(three_dots_button, 30):
                        click(three_dots_button_region.find(three_dots_button))
                        wait(1)
                        cancel_button = "cancel_button.png"
                        if cancel_button_region.exists(cancel_button, 120):
                            click(cancel_button_region.find(cancel_button))
                            wait(1)
    except Exception as e:
        print("Error on Episode {}: {}".format(episode_number, e))

    # If the episode was processed successfully, close tabs
    if success:
        # Close the Downloads tab
        type("w", Key.CTRL)  # Close the Downloads tab
        wait(1)

        # Close the current episode tab
        type("w", Key.CTRL)  # Close the episode tab
        wait(1)
        type("w", Key.CTRL) 
        wait(1)


    else:
        with open(skipped_file, "a") as f:
                        f.write("Episode {}\n".format(episode_number))

print("Download links saved to: {}".format(output_file))
