# WaveNote AI

A front-end prototype of an audio annotation workspace: organise audio into projects, mark regions on a timeline, and attach labels and notes to them.

## What works

- Sign up and log in, with data kept in the browser
- Create projects and upload audio files
- Select regions on the timeline and save them with a title and label
- Add notes and labels to regions
- A library view of files, regions, notes and labels

## What is simulated

This is a UI prototype with no backend or model behind it.

- The AI assistant returns pre-written replies
- The waveform is a generated placeholder and does not reflect the uploaded audio
- Accounts and data live in `localStorage`, including passwords in plain text, so do not use a real password

## Tech stack

React 19, Vite, Tailwind CSS 4, React Router and Lucide icons.

## Run it

```bash
npm install
npm run dev
```
