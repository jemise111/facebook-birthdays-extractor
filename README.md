# Facebook Birthdays → Calendar

Scrapes your Facebook friends' birthdays and converts them into a `.ics` file you can import into Google Calendar, Apple Calendar, or any other calendar app that supports the iCalendar standard.

## Requirements

- A modern web browser (Chrome, Firefox, Safari, Edge, etc.)
- Node.js

## Step 1: Scrape birthdays from Facebook

1. Log in to Facebook and go to [https://www.facebook.com/events/birthdays](https://www.facebook.com/events/birthdays)

2. Open the browser console:
   - **Mac:** `Cmd + Option + I` → click the **Console** tab
   - **Windows/Linux:** `F12` → click the **Console** tab

3. Copy the entire contents of `scrape_birthdays.js` and paste it into the console, then press `Enter`

4. The script will:
   - Scroll down the page automatically to load all months
   - Hover over every birthday avatar to reveal the date
   - Download a `birthdays.csv` file when complete

5. Move `birthdays.csv` into this project directory

## Step 2: Generate the ICS file

From the project directory, run:

```bash
node csv_to_ics.js
```

This reads `birthdays.csv` and outputs `birthdays.ics`, with one recurring annual all-day event per person. Birthdays that have already passed this year will first occur next year.

## Step 3: Import into your calendar

### Google Calendar

1. Go to [calendar.google.com](https://calendar.google.com)
2. In the left sidebar, click **+** next to "Other calendars" → **Create new calendar**
3. Name it (e.g. "Birthdays") and click **Create calendar**
4. Click the gear icon (top right) → **Settings**
5. In the left sidebar, click **Import & export**
6. Under **Import**, click **Select file** and choose `birthdays.ics`
7. Select your new calendar from the dropdown and click **Import**

### Apple Calendar

1. Open the Calendar app
2. Go to **File → New Calendar** to create a dedicated calendar (optional but recommended)
3. Go to **File → Import** and select `birthdays.ics`
4. Choose which calendar to add the events to and click **OK**
