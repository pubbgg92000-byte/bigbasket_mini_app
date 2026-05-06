# Fast Order UI + HTTP Traffic Capture

Capture target: `https://codesnation.xyz/fast_orderrr/home.php`
Capture date: 2026-05-06
Browser: Google Chrome 147 on macOS
Traffic tool: HTTP Toolkit, filtered by `codesnation.xyz`

## UI Map

### Global Shell
- Mobile-width storefront centered in the desktop browser.
- Header: hamburger menu, `bb Codesnation`, `ONLINE GROCERY STORE`, delivery selector showing `500087`, cart badge.
- Search bar: placeholder `Search "vegetables", "milk", "bread"...`.
- Bottom nav: Home, Shop, Cart, Orders, Account, Channel.
- Floating cart bar: `2 items in cart`, `View Cart`.

### Home
- Greeting card with account name and phone.
- Delivery chips: `BBNow`, `Home`, `2 in cart`.
- Delivery mode segmented control: `Express BBNow`, `Schedule`.
- Cart summary strip with checkout button.
- Category tiles: Vegetables, Fruits, Dairy, Bakery, Meat, Beverages, Staples, Snacks, Beauty, Cleaning, Cooking, Frozen, Pet Care, Baby.
- Quick access tiles: Shop Now, My Cart, My Account, Add Address, My Orders.

### Shop
- Delivery mode controls stay at top.
- Address row: `Home - DLR Enclave, Sainikpuri`, address dropdown.
- Product URL add form: product URL input, quantity dropdown, `+ Add`.
- Empty state before search/category selection: shopping bag image, `Search for anything`, quick category chips.
- Category/search results for `Vegetables`: 18 product cards.
- Product card pattern: discount badge, wishlist button, product image, brand, product name, pack size, current price, old price, optional rating, `ADD`.
- Visible products included: 5 Mix Vegetable, Local Tomato, Coriander Leaves Without Roots, Ladies' Fingers, Potato, Baby Bottle Gourd, Methi/Venthaya Keerai, Cauliflower, Beetroot, Onion, Cabbage, Palak, Cucumber, Curry Leaves, Purple Brinjal, Coccinia, Broad Beans, Ridge Gourd.

### Cart
- Header: `My Cart` with back button.
- Delivery mode and address row remain visible.
- Empty cart panel: cart illustration, `Your cart is empty!`, `Looks like you haven't added anything yet`, `Start Shopping`.
- Note: header/floating badge still showed `2`, but the cart detail page reported empty.

### Orders
- Header: `My Orders`.
- Two order cards visible:
- `BNN-1981948838-20260506`, `06 May 2026, 04:25 PM`, status `Cancelled`, amount `Rs361`, payment `Cash On Delivery`.
- `BNN-1981948051-20260506`, `06 May 2026, 04:24 PM`, status `Cancelled`, amount `Rs440`, payment `Cash On Delivery`.

### Account / Addresses
- Header: `My Account`.
- Profile card: avatar, name, phone, bound email.
- Rows: My Orders, Add New Address, Bind Email, Logout.
- BBNow Delivery Check panel: latitude input, longitude input, `Detect GPS`, `Check Now`.
- Saved Addresses section: `Home`, default badge, Hyderabad, `500087`, delete button, `+ Add`.

### Add Address
- Address type segmented buttons: Home, Work, Other.
- Required location section: `Detect via GPS`.
- Manual coordinates: latitude, longitude, `Set Coordinates`.
- Prefilled contact fields: first name, last name, mobile number.
- Address fields: house/flat no., apartment/society, landmark, area/locality, pincode.
- Primary action: `Save Address`.

### Side Menu Drawer
- Account header with avatar, name, phone.
- Navigation items: Home, Shop, My Cart, My Orders, My Addresses, Add Address, Bind Email, Join Telegram Channel.
- Logout action pinned at bottom.

## HTTP Toolkit Traffic

Filtered traffic for `codesnation.xyz` showed 7 captured requests:

| Method | Status | Host | Path |
| --- | ---: | --- | --- |
| GET | 404 | codesnation.xyz | `/fast_orderrr/home.php.` |
| GET | 302 | codesnation.xyz | `/cdn-cgi/challenge-platform/scripts/jsd/main.js` |
| GET | 200 | codesnation.xyz | `/cdn-cgi/challenge-platform/h/g/scripts/jsd/fe6331af5207/main.js` |
| GET | 404 | codesnation.xyz | `/favicon.ico` |
| POST | 200 | codesnation.xyz | `/cdn-cgi/challenge-platform/h/g/jsd/oneshot/fe6331af5207/.../9f77a12999172e97` |
| GET | 302 | codesnation.xyz | `/fast_orderrr/home.php` |
| GET | 200 | codesnation.xyz | `/fast_orderrr/index.php` |

## Selected Request Detail

Selected request: `GET https://codesnation.xyz/fast_orderrr/index.php`

Request headers observed:
- `Accept: text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7`
- `Accept-Encoding: gzip, deflate, br, zstd`
- `Accept-Language: en-GB,en-US;q=0.9,en;q=0.8`
- `Connection: keep-alive`
- `Host: codesnation.xyz`
- `Sec-Fetch-Dest: document`
- `Sec-Fetch-Mode: navigate`
- `Sec-Fetch-Site: none`
- `Sec-Fetch-User: ?1`
- `Upgrade-Insecure-Requests: 1`
- `User-Agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Safari/537.36`

Sensitive cookie values were visible in HTTP Toolkit but intentionally not copied here.

Response detail:
- Status: `200 OK`
- `Content-Type: text/html; charset=UTF-8`
- `Content-Encoding: zstd`
- `Cache-Control: no-store, no-cache, must-revalidate`
- `Server: cloudflare`
- `X-Powered-By: PHP/8.5.3`
- Body size shown by HTTP Toolkit: `22.6 kB`
- Response body began with `<!DOCTYPE html>` and page title `Login - FastXHub`.

## Notes

- The logged-in UI navigation appeared to be client-side after the page was loaded. Moving between Home, Shop, Cart, Orders, Account, Add Address, and opening the menu drawer did not create separate `codesnation.xyz` HTTP rows in HTTP Toolkit.
- HTTP Toolkit export-to-HAR is disabled in this installation because it is a Pro feature, so the traffic was captured from the visible HTTP Toolkit request table and selected detail pane.
- One accidental click opened `telegram.dog/codesnation` in a new tab while mapping the bottom Channel shortcut; no checkout, save-address, logout, delete, or order action was submitted.
