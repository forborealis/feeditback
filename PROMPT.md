# FeedITBack — MVP Prompt

## Role
You are an expert Fullstack Developer.

## Objective
Develop the Minimum Viable Product (MVP) for a responsive web application called **FeedITBack**. This platform allows users in an organization to track their tech event participation, share event photos, and provide actionable, AI-enhanced feedback.

## Tech Stack & Architecture
- **Frontend**: React JS, TypeScript  
- **Backend / Microservice**: A Python microservice dedicated to sentiment analysis  
- **AI Integration**: Strictly use the **Gemini 2.5 Flash** model for the automated reply/suggestion feature  

## Design System
- **Typography**: Poppins  
- **Color Palette**: White, Black, Dark Blue, Light Blue  
- **Theming**: Implement a theme toggle supporting Dark, Light, and System modes  

## Core Features to Implement

### 1) Event Dashboard & Tracking
- A dashboard where users can view Past, Present, and Upcoming tech events.
- A tracking system showing the user's history of participation in these events.

### 2) Advanced Feedback System
- A feedback form consisting of **exactly 7** highly specific questions tailored to tech events.
- Questions 1–6 should use a **1–5 star Likert scale** rating system.
- Question 7 must be a **free-text input box** for overall insights.
- **Sentiment Analysis**: The free-text input must be processed by the Python microservice using the **VADER** library. The analyzer must accurately support both **English and Filipino** text inputs to classify the sentiment as **Positive, Neutral, or Negative**.
- **Transparency**: Users must be able to view the submitted feedback and ratings from other attendees.

### 3) AI-Powered Insights & Replies
- Use **Gemini 2.5 Flash** to automatically generate a reply to the user's feedback.  
- This AI reply should acknowledge their input and highlight what the organizers should prioritize in upcoming events based on the user's specific text, rating patterns, and sentiment analysis results.

### 4) Event Media Gallery
- Allow attendees to upload images captured during the event.
- Create a shared gallery where all attendees can view and download uploaded event images.

## Instructions
Please provide the project structure, the necessary TypeScript interfaces, the Python microservice setup for VADER (handling English/Filipino text), and the core React component code to implement this MVP.