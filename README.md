# Polyglot Assembler

A powerful AI-powered tool to convert high-level programming languages into various assembly architectures.

## Features
- Convert from C, C++, Rust, Python, Go, Swift, Java.
- Target x86, ARM, RISC-V, MIPS, WebAssembly.
- Powered by Gemini 3.1 Pro.
- Modern, responsive UI.

## Local Installation

To run this project on your computer, follow these simple steps:

### 1. Prerequisites
- **Node.js**: Make sure you have Node.js installed (v18 or higher recommended). Download it from [nodejs.org](https://nodejs.org/).

### 2. Setup
1. Extract the ZIP file to a folder.
2. Open a terminal (Command Prompt or PowerShell on Windows, Terminal on Mac/Linux) in that folder.
3. Install the dependencies:
   ```bash
   npm install
   ```

### 3. Configuration
1. Create a file named `.env` in the root directory.
2. Add your Gemini API Key:
   ```env
   GEMINI_API_KEY=your_api_key_here
   ```
   *You can get a free API key from [Google AI Studio](https://aistudio.google.com/).*

### 4. Run the App
Start the development server:
```bash
npm run dev
```
The app will be available at `http://localhost:3000`.

## Build for Production
To create a production-ready build:
```bash
npm run build
```
The output will be in the `dist` folder.
