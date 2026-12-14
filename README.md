# Mitraphix QR Code - ISO/IEC 18004 Edition 🚀

A production-grade Adobe Illustrator ExtendScript designed to generate pristine, vector-native QR codes directly on your artboard, featuring a built-in Kazuhiko Arase QR engine, native mobile URI payload formatting, and an optimized layer hierarchy.

![Mitraphix QR Code Preview](screenshot.png)

## 📥 Download Latest Release
[![Download v1.0.0](https://img.shields.io/badge/Download-v1.0.0--Stable-blue?style=for-the-badge&logo=gitlab)](https://gitlab.com/mitraphix/mitraphix-qr-code/-/releases)

> 🚀 **[Click Here to Download the Latest Script from GitLab Releases](https://gitlab.com/mitraphix/mitraphix-qr-code/-/releases)**

Built by **[Mitraphix Design](https://gitlab.com/mitraphix)**, this tool is optimized for precision, mobile camera compatibility, and seamless integration into your daily workflow.

---

## 🎬 Video Demonstration

[![Mitraphix QR Code Video Demonstration](https://img.youtube.com/vi/pi7Upk6A8E4/hqdefault.jpg)](https://youtu.be/pi7Upk6A8E4)

Click the thumbnail above to watch the demonstration on YouTube.

---

## 🚀 Core Technical Highlights

* **Pure Vector Generation:** Generates perfect, row-run optimized vector rectangles in Illustrator without relying on pixelated image tracing or external web APIs.
* **ISO/IEC 18004 Standard Compliance:** Powered by a fully self-contained, pure ES3-compatible Kazuhiko Arase QR math engine. 
* **Error Correction Level H:** Natively defaults to high (~30%) redundancy error correction, making it perfectly suited for overlaying branding, logos, or icons into the center of the QR code without destroying scannability.
* **3-Tier Layer Hierarchy:** Automatically organizes the generated artwork into a pristine layer structure inside Illustrator:
  * 📁 **Modules:** Contains all black data paths.
  * 📁 **Finders:** Contains the three distinct 7x7 corner finder patterns.
  * ⬛ **Background:** Contains the solid white quiet-zone background rectangle positioned exactly at the bottom.
* **Clean Quiet Zones:** Mathematically guarantees a 1-module white separator gap around all three finder patterns to prevent data modules from touching them, ensuring instant smartphone detection.
* **Fast Native UI:** Utilizes ScriptUI with strict bounding definitions to eliminate Illustrator UI reflow lag, providing instantaneous typing and panel switching.

---

## 📱 Supported URI Schemes & Payloads

The script flawlessly outputs the industry-standard protocols required by modern iOS, Android, and Google Lens OEM camera intents:

* **Plain Text:** Outputs 100% naked, unescaped, and un-prefixed raw text blocks designed specifically to trigger native OS "Copy Text" interactions.
* **Text Message (SMS):** Uses the universal OEM standard SMSTO:<PhoneNumber>:<Message>, actively stripping extraneous characters while preserving international + prefixes to perfectly launch native SMS composers.
* **Email:** Implements the strict mailto:<EmailAddress>?subject=<EncodedSubject>&body=<EncodedBody> URI, safely percent-encoding bodies and subjects for seamless OS mail routing.
* **Business Card (vCard 3.0):** Compiles multi-field contact data into a fully valid BEGIN:VCARD ... END:VCARD block for instant address book saving.
* **Web Hyperlink:** Automatically parses URLs and guarantees standard https:// prepending for instant web routing.

---

## 🛠️ System Requirements & Compatibility

* **Adobe Illustrator:** CC 2018 or newer recommended (Fully compatible with modern 2026 releases).
* **Scripting Engine:** Adobe ExtendScript (JavaScript 1.5 / ES3). No Node.js, plugins, or external dependencies required.
* **Platform:** Natively verified on both macOS and Windows.
* **Mobile Scanning Compatibility:** Tested against Apple iOS Camera, Android Stock Camera, Google Lens, and major OEM scanners (Samsung, Xiaomi, Oppo).

---

## 🛠️ Installation & Usage

1. Save the main script code as MX_QR_Code.js.
2. Launch the script in Illustrator:
   * **🚀 Recommended:** Run it via the **Mitraphix Script Launcher** for instant, one-click access.
   * **Alternative:** Go to **File > Scripts > Other Script...** and select the .js file.
   *(Tip: To make it permanent, drop the .js file into your Illustrator Presets > en_US > Scripts folder, restart Illustrator, and it will appear directly in your File > Scripts menu.)*
3. Enter your data, specify the output size and unit (px, mm, cm, in, pt), and hit **OK** to instantly generate your vector QR Code on the active artboard.

---

## 💼 About Mitraphix Design

Mitraphix Design is committed to delivering high-quality visual communication and professional workflow solutions. Mitraphix QR Code was developed to bridge the gap between creative vector artwork and technical, standard-compliant digital data encoding.

**Founder & Developer:** Suman Mitra  
**Brand:** Mitraphix Design  
**Official Repository:** [GitLab Profile](https://gitlab.com/mitraphix)  
**YouTube Channel:** [Mitraphix on YouTube](https://www.youtube.com/@mitraphix)

---

## ❤️ Support the Project

If **Mitraphix QR Code** saves you time and speeds up your workflow, consider supporting its development! Your contributions help me keep the project open-source and bring new features.

[![PayPal Donate](https://img.shields.io/badge/PayPal-Donate-00457C?style=for-the-badge&logo=paypal&logoColor=white)](https://paypal.me/mitraphix)

---
Copyright (c) 2026 Mitraphix Design. All rights reserved.
