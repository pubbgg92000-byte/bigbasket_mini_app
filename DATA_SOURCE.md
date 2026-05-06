# S2Dee Product Database

S2Dee uses `data/products.json` by default. It currently contains 197 products with category, price, MRP, discount, rating, stock, tags, ETA, and image URL fields.

## Free Google Sheets Option

You can use Google Sheets as the product database without paid infrastructure:

1. Create a Google Sheet with these columns:

```txt
id,brand,name,size,price,mrp,discount,category,image,rating,stock,tags,eta
```

2. Publish the sheet to the web as CSV.
3. Run:

```sh
GOOGLE_SHEET_CSV_URL="https://docs.google.com/spreadsheets/d/e/.../pub?output=csv" npm run dev:sheet
```

If the sheet URL is unavailable, the app falls back to `data/products.json`.

## Recommended Setup

Use `data/products.json` for development and Google Sheets for easy non-technical catalog editing. Later, this can move to Supabase, Firebase, or Postgres if you want accounts, admin users, and persistent orders.
