
# 🌟ReadQuest🌟

ReadQuest is a pay-per-article reading platform where users can unlock premium articles either by making a small x402 payment or by completing an interactive task.


## 🛠️The Problem

Most online reading platforms optimize for clicks, subscriptions, or ad revenue. 
There is little incentive for readers to actually engage with and understand the content.

ReadQuest explores a different approach by making engagement itself a way to unlock content.
## ⚙️How It Works

* Browse premium articles.
* Choose how to unlock an article:
    - Make a small x402 payment.
    - Complete an interactive task based on the article.
* Successfully complete the task to unlock the article.
* Continue reading and earn rewards for meaningful engagement.
    
## 🚀Features

- Premium article access
- x402-powered crypto payments
- On-chain payment verification
- Reward users for engaging with educational content



## 💻Tech Stack

* React
* Node.js
* Express
* MongoDB
* x402
* EVM


## 🏛️Architecture

                                    ┌──────────────┐
                                    │     User     │
                                    └──────┬───────┘
                                           │
                                           ▼
                                    ┌──────────────┐
                                    │   ReadQuest  │
                                    │   Frontend   │
                                    └──────┬───────┘
                                           │
                                ┌──────────┴──────────┐
                                ▼                     ▼
                        ┌──────────────┐      ┌──────────────┐
                        │    Tasks     │      │     x402     │
                        │ Verification │      │   Payments   │
                        └──────┬───────┘      └──────┬───────┘
                               │                     │
                               └──────────┬──────────┘
                                          ▼
                                  ┌──────────────┐
                                  │    Article   │
                                  │    Access    │
                                  └──────────────┘


                                  
                                        
                                  ┌───────────────┐
                                  │    Company    │
                                  └───────┬───────┘
                                          │
                               ┌──────────┴──────────┐
                               ▼                     ▼
                        ┌─────────────┐       ┌─────────────┐
                        │    Tasks    │       │  Analytics  │
                        └─────────────┘       └─────────────┘

## 🖥️Installation

Install ReadQuest with npm

```bash
  git clone https://github.com/YakshitAgarwal/readquest
  cd readquest
  npm install

  For frontend:
    cd frontend
    npm install
    npm run dev

  For backend:
    cd backend
    node index.js
```
    
## 🎬Demo

- Live App: 
- Demo Link: 

