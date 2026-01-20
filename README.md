# 🏠 Zoopla New Homes Dashboard

A live property search dashboard that fetches data from Zoopla using Bright Data.

![Dashboard Preview](https://via.placeholder.com/800x400?text=Zoopla+Dashboard)

---

## ⚡ Quick Start

### Step 1: Install Dependencies

```bash
cd zoopla-app
npm install
```

### Step 2: Configure Your API Key

Create a `.env` file in the project folder:

```bash
# Copy the example file
cp .env.example .env

# Edit .env and add your Bright Data API key
BRIGHT_DATA_API_KEY=your_actual_api_key_here
```

**To get your API key:**
1. Go to https://brightdata.com/cp/setting/users
2. Copy your API token
3. Paste it in the `.env` file

### Step 3: Start the Server

```bash
npm start
```

### Step 4: Open the Dashboard

Open your browser to: **http://localhost:3000**

---

## 🎯 How It Works

```
┌──────────────────────────────────────────────┐
│           YOUR BROWSER                        │
│   ┌──────────────────────────────────────┐   │
│   │  Enter: G1 1AA                       │   │
│   │  Click: [Search Properties]          │   │
│   └──────────────────────────────────────┘   │
│                    │                          │
│                    ▼                          │
│   ┌──────────────────────────────────────┐   │
│   │  Results:                            │   │
│   │  • The Kelvingrove - £354,995        │   │
│   │  • The Blythswood - £244,995         │   │
│   │  • The Templeton - £404,995          │   │
│   └──────────────────────────────────────┘   │
└──────────────────────────────────────────────┘
                    │
                    ▼
┌──────────────────────────────────────────────┐
│        YOUR SERVER (localhost:3000)          │
│                    │                          │
│                    ▼                          │
│            BRIGHT DATA API                    │
│         (Bypasses anti-bot)                   │
│                    │                          │
│                    ▼                          │
│            ZOOPLA.CO.UK                       │
└──────────────────────────────────────────────┘
```

---

## 📁 Project Structure

```
zoopla-app/
├── server.js          # Backend server (Express.js)
├── package.json       # Dependencies
├── .env.example       # API key template
├── .env               # Your API key (create this!)
├── public/
│   └── index.html     # Frontend dashboard
└── README.md          # This file
```

---

## 🔧 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | Dashboard UI |
| `/api/search` | POST | Search properties |
| `/api/config` | POST | Set API key at runtime |
| `/api/health` | GET | Check server status |

### Search Request Example

```javascript
fetch('http://localhost:3000/api/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        postcode: 'G1 1AA',
        radius: '1',
        minPrice: '200000',
        maxPrice: '1000000',
        bedrooms: '2'
    })
})
```

---

## 🔒 Security Notes

- **Never commit your `.env` file** to version control
- The `.env` file is in `.gitignore` by default
- Rotate your API key if you accidentally expose it

---

## 🐛 Troubleshooting

### "API KEY NOT CONFIGURED"
- Make sure you created a `.env` file
- Check that `BRIGHT_DATA_API_KEY` is set correctly
- Restart the server after changing `.env`

### "SERVER OFFLINE"
- Make sure you ran `npm start`
- Check that port 3000 is not in use

### No results showing
- Bright Data free tier has 5,000 requests/month
- Check your API key is valid
- Demo data will show if there's an API error

---

## 📈 Next Steps

- [ ] Add property images
- [ ] Save favorite properties
- [ ] Add chatbot interface
- [ ] Deploy to cloud

---

## 📄 License

MIT
