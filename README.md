# BitLinks - URL shortener (Next.js + MongoDB)

## Run
```
npm install
npm run dev
```
Open http://localhost:3000

No MongoDB setup needed: a local MongoDB starts automatically (first start downloads it, takes a minute or two). Links are saved in the `.data` folder.

To use MongoDB Atlas instead, put your connection string in `.env.local` as `MONGODB_URI=...` and restart.
