<div align="center">

# Netchhara (নেটছাড়া)

### Offline chat and file sharing for your local network. No internet, no accounts, no cloud.

Turn a phone, laptop or Raspberry Pi into a private Telegram-style chat room that works over a **hotspot or Wi-Fi without internet access**.

**Developed by [Akher Sheikh](https://akher.dev)**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg)](https://nodejs.org)
[![Works offline](https://img.shields.io/badge/works-offline-success.svg)](#how-it-works)
[![Termux ready](https://img.shields.io/badge/Termux-ready-black.svg)](#android-termux)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-orange.svg)](#contributing)

</div>

> **Netchhara** means "without net" in Bengali.

## Why Netchhara?

Sometimes a group is in the same room (a meeting, class, workshop, camp, field trip or hackathon) but nobody has a working internet connection, and you still need to share text, photos, PDFs or other files.

Netchhara lets one device act as the **host server**. Everyone else joins from their browser by scanning a QR code. There is nothing to install on the other phones or computers.

## The story behind Netchhara

Netchhara started in a small meeting.

One of the participants had a draft document as a PDF and wanted everyone to read it and discuss it together. There was just one problem: there was **no internet and no hotspot** in the room. Everyone could not simply open the file on their own device. Bluetooth and other sharing methods would have worked, but sending one file to every person, one by one, was slow and annoying, and the discussion never really started.

I always keep [Termux](https://termux.dev) on my phone, and that is when the idea came: *what if my phone itself becomes the server?*
A phone hotspot does not need internet to create a local network. If everyone joins it, my phone can host a small website that all of us open in the browser, with chat and file sharing inside. No internet, no apps to install, no accounts.

That idea became **Netchhara** (নেটছাড়া, "without net"). I built it for myself first, and now I am sharing it so that anyone facing the same problem can use it too.

— [Akher Sheikh](https://akher.dev)

## Where is it useful?

- **Meetings and reviews:** share a draft PDF or slides and discuss it together, with everyone looking at the same file.
- **Classrooms, madrasas and labs:** hand out notes, question papers and assignments without using mobile data.
- **Workshops, hackathons and events:** share files and announcements when the venue Wi-Fi is poor or missing.
- **Trips, camping and field work:** keep a group chat and exchange photos far from any network tower.
- **Power cuts, remote areas and low-connectivity places:** stay in touch with the people around you.
- **Offices and clients:** pass large files between devices quickly, without sending them through the cloud.

## Features

- **Works with zero internet.** Uses only your local network (phone hotspot, router Wi-Fi, laptop hotspot).
- **Group chat in real time**, with typing indicators, join/leave notices and an online list.
- **File and photo sharing** with image previews, upload progress and download links. Files upload only after you press Send.
- **QR code to join.** The host taps the QR icon and others scan it. It is also printed in the terminal.
- **Dark, Telegram-style UI** that is mobile-first and also works on desktop.
- **Remembers every device.** A private device ID is stored in the browser, so refreshing the page or restarting the server never creates a duplicate user.
- **Device names by default.** Guests get their device model as the username and can change it.
- **Host badge.** The host has a fixed name that guests cannot take.
- **Chats saved to disk.** Every run creates a new folder such as `chat-2026-12-18-01` with `chat.json` and all uploaded files.
- **Offline UI.** All icons and styles are bundled. Nothing is loaded from a CDN.
- **Tiny and simple.** One Node.js server, one HTML file, four dependencies.

## Screenshots

<table align="center">
  <tr>
    <td align="center" width="33%">
      <img src="docs/ss2.jpg" alt="Netchhara chat with messages and file sharing">
      <br><sub><b>Chat and file sharing</b></sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/ss3.jpg" alt="Netchhara QR code for joining over hotspot">
      <br><sub><b>Join with a QR code</b></sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/ss1.jpg" alt="Netchhara server running in Termux">
      <br><sub><b>Running in Termux</b></sub>
    </td>
  </tr>
</table>

## How it works

```
 ┌───────────────────────┐        hotspot / Wi-Fi (no internet needed)
 │  Host device          │◄──────────────┬───────────────┬──────────────┐
 │  runs Netchhara       │               │               │              │
 │  http://192.168.x.x   │           Phone A         Phone B        Laptop
 └───────────────────────┘          (browser)       (browser)      (browser)
```

1. The host starts Netchhara and turns on a hotspot (or connects to any Wi-Fi network).
2. Guests connect to the same network.
3. Guests scan the QR code, or open the URL shown by the host.
4. Messages and files go to the host first, then the host distributes them to everyone.

## Requirements

- [Node.js](https://nodejs.org) **18 or newer**
- Devices on the **same local network**

## Quick start

### Android (Termux)

Install Termux from [F-Droid](https://f-droid.org/packages/com.termux/) (the Play Store version is outdated).

```bash
pkg update && pkg upgrade -y
pkg install nodejs git -y

git clone https://github.com/AkherSheikh/netchhara.git
cd netchhara
npm install

termux-wake-lock      # keep the server alive when the screen is off
npm start
```

Turn on your phone hotspot, let others connect to it, then show them the QR code.

> Keep the project inside the Termux home folder (`~`). Running `npm install` on shared storage (`/sdcard`) can fail because it does not support symlinks.

### Linux

```bash
# Debian / Ubuntu
sudo apt update && sudo apt install -y git nodejs npm

# Fedora
# sudo dnf install -y git nodejs

# Arch
# sudo pacman -S git nodejs npm

node -v   # must be v18 or newer

git clone https://github.com/AkherSheikh/netchhara.git
cd netchhara
npm install
npm start
```

If you run a firewall, allow the port: `sudo ufw allow 3000/tcp`.
If your distro ships an old Node.js, install a current one with [nvm](https://github.com/nvm-sh/nvm).

### macOS

```bash
brew install node git

git clone https://github.com/AkherSheikh/netchhara.git
cd netchhara
npm install
npm start
```

### Windows (PowerShell)

```powershell
winget install OpenJS.NodeJS.LTS
winget install Git.Git

git clone https://github.com/AkherSheikh/netchhara.git
cd netchhara
npm install
npm start
```

When Windows Firewall asks, allow access on **private networks**.

### Run without cloning (npx)

```bash
npx github:AkherSheikh/netchhara
```

## Joining the chat

1. Start the server on the host device. The terminal prints the addresses and a QR code.
2. Make sure everyone is on the same hotspot or Wi-Fi.
3. **Host:** open `http://localhost:3000` on the host device. You join as the host automatically.
4. **Guests:** tap the **QR icon** in the host's app and scan it with a camera, or type the URL (for example `http://192.168.43.1:3000`) into any browser.

Common hotspot addresses: Android `192.168.43.1`, iPhone `172.20.10.1`. Netchhara shows the real address for you.

## Options

```bash
npm start -- --port 8080 --name "@alice" --data ~/netchhara-data
```

| Option | Short | Environment variable | Default | Description |
| --- | --- | --- | --- | --- |
| `--port <number>` | `-p` | `NETCHHARA_PORT` | `3000` | Port to listen on |
| `--name <name>` | `-n` | `NETCHHARA_NAME` | `@host` | Display name of the host |
| `--data <folder>` | `-d` | `NETCHHARA_DATA` | `./netchhara-chats` | Where chats and uploaded files are saved |
| `--help` | `-h` | | | Show help |

## Where are my chats and files saved?

Each run creates a new folder:

```
netchhara-chats/
└── chat-2026-12-18-01/
    ├── chat.json      # all messages
    └── uploads/       # all shared files
```

Starting the server again creates `chat-2026-12-18-02` and starts a fresh chat. Old sessions are never deleted or modified.

## FAQ and troubleshooting

### How can I chat without internet?
Create a hotspot on one device (or use a Wi-Fi router that has no internet), connect the other devices to it, and run Netchhara on the host. Everything stays inside the local network.

### Others cannot open the link
- Make sure everyone is on the **same** network as the host.
- Use `http://`, not `https://`.
- Some routers and hotspots enable **client isolation** (AP isolation), which blocks device-to-device traffic. Turn it off, or use a phone hotspot.
- Check your firewall (see the Linux and Windows steps above).

### The QR icon shows an error
Run `npm install` again on the host so the `qrcode` package is installed.

### Termux does not print an IP address
Some Android versions block network interface listing. Netchhara then falls back to `192.168.43.1`. You can check the real address with `ip addr` or `ifconfig` (`pkg install net-tools`).

### The server stops when the screen turns off (Android)
Run `termux-wake-lock` before starting Netchhara and disable battery optimisation for Termux.

### Port 3000 is already in use
Start on another port: `npm start -- --port 3001`.

### Why does my device name look strange (for example `Android-482`)?
Browsers hide the real device name. Netchhara guesses a model name when it can. Tap the title bar, open **People** and choose **Change my name**.

### Can iPhone and iPad users join?
Yes. Any modern browser works. Nothing needs to be installed.

### What happens if I refresh the page or restart the server?
Your device ID is stored in the browser (localStorage), so you keep your name and your own messages stay on your side of the chat. After a server restart a new chat folder is created and the page reconnects automatically. Private or incognito tabs have no persistent storage, so they appear as a new user.

## Security and privacy

Netchhara is designed for **trusted local networks**.

- There is **no login and no encryption** (plain HTTP). Anyone on the same network who knows the address can join and read the chat and files.
- Use a hotspot or Wi-Fi network protected with a WPA2/WPA3 password.
- Do **not** expose Netchhara to the public internet (no port forwarding, no tunnels).
- Uploaded files are stored as received. Only open files from people you trust.
- Nothing leaves your network. There is no analytics, tracking or cloud service.

## Project structure

```
netchhara/
├── server.js          # Express + Socket.IO server, uploads, QR endpoint
├── public/
│   └── index.html     # Complete client UI (HTML, CSS, JS, inline icons)
├── package.json
├── LICENSE
└── README.md
```

**Built with:** Node.js, Express, Socket.IO, Multer, qrcode.

## Roadmap

- [ ] Optional room PIN or password
- [ ] Private (direct) messages
- [ ] Delete and edit messages
- [ ] Export a chat as HTML or ZIP
- [ ] Installable PWA
- [ ] Light theme and more languages
- [ ] Emoji picker and voice notes

Ideas and pull requests are welcome.

## Contributing

1. Fork the repository.
2. Create a branch: `git checkout -b feature/my-feature`
3. Make your changes and test them with `npm start` on two devices.
4. Commit and open a pull request.

Please keep the project simple: no build step, and as few dependencies as possible.

## License

[MIT](LICENSE) © [Akher Sheikh](https://akher.dev)

---

## বাংলায় সংক্ষেপে

**নেটছাড়া (Netchhara)** একটি ওপেন সোর্স টুল, যা দিয়ে **ইন্টারনেট ছাড়াই** একই হটস্পট বা Wi-Fi এর মধ্যে চ্যাট করা এবং ফাইল, ছবি ও PDF শেয়ার করা যায়।
একজন তার ফোনে (Termux) বা কম্পিউটারে সার্ভার চালু করেন, বাকিরা QR কোড স্ক্যান করে ব্রাউজার থেকেই যুক্ত হয়ে যান। কাউকে কিছু ইনস্টল করতে হয় না।

**তৈরির গল্প:** একটা ছোট মিটিংয়ে একজন খসড়া PDF নিয়ে আলোচনা করতে চেয়েছিলেন, কিন্তু সেখানে ইন্টারনেট বা হটস্পট কিছুই ছিল না। সবার ডিভাইসে ফাইলটা পৌঁছানো ঝামেলার ছিল, আর আলোচনাও শুরু করা যাচ্ছিল না। আমার ফোনে Termux ছিল, তাই ভাবলাম নিজের ফোনকেই সার্ভার বানালে কেমন হয়। সেখান থেকেই নেটছাড়ার জন্ম।

```bash
pkg install nodejs git -y
git clone https://github.com/AkherSheikh/netchhara.git
cd netchhara && npm install && npm start
```

তৈরি করেছেন [Akher Sheikh](https://akher.dev)।
