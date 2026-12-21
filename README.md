# LifeTrace AI – AI-Powered Lost and Found Platform

An AI-powered lost and found platform that helps people reconnect with their lost belongings through intelligent image matching.

## About the Project

LifeTrace AI is a web-based application where users can report lost or found items by uploading an image and providing item details.

The platform uses a pretrained **CLIP (Contrastive Language–Image Pre-training) model** to compare images and identify visually similar objects between lost and found reports.

## Features

- **Report Lost Items:** Submit details and images of lost belongings.
- **Report Found Items:** Help others recover their belongings.
- **Image Upload:** Upload item images for visual matching.
- **AI Image Matching:** Use CLIP image embeddings and cosine similarity to find visually similar items.
- **Recently Reported:** Browse the latest lost and found reports.
- **Contact Owner:** Contact the person who reported a matching item through email.
- **Responsive Design:** Access the application on desktop and mobile devices.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js, Vite |
| Styling | CSS |
| Backend | Python, FastAPI |
| Database | SQLite |
| AI Model | Pretrained CLIP |
| Image Processing | Pillow |
| Version Control | Git and GitHub |

## How It Works

1. A user reports a lost or found item with an image.
2. The image and item details are stored by the application.
3. CLIP generates image embeddings.
4. The system compares image embeddings using cosine similarity.
5. Potentially similar items are displayed as matches.
6. Users can contact the person who reported the matching item.

## Project Structure

```text
LifeTrace-AI/
│
├── backend/
│   ├── database/
│   ├── models/
│   ├── routers/
│   ├── schemas/
│   ├── services/
│   └── main.py
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── App.jsx
│       ├── App.css
│       └── FindMatches.jsx
│
└── .gitignore
```

## Project Status

Core features implemented, including item reporting, image uploads, database storage, AI-based image matching, and contact functionality.

## Future Enhancements

- User authentication and role-based access.
- Improved matching accuracy.
- Email notifications for potential matches.
- Deployment to a cloud platform.

## Author

**Mereena George**

GitHub: [@mereenageorge](https://github.com/mereenageorge)
