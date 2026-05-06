# Fast Order Traffic Implementation Map

This project mirrors the captured Fast Order flow with sanitized local endpoints. It does not use captured access keys, cookies, PHP session IDs, passwords, OTPs, or live backend secrets.

## Login Flow

Captured-style route:

- `GET /fast_orderrr/index.php?action=check_exist&mobile=<mobile>`
- `POST /fast_orderrr/index.php`
  - `action=send_otp`
  - `mobile=<mobile>`
- `POST /fast_orderrr/index.php`
  - `action=verify_otp`
  - `otp=<otp>`
- `POST /fast_orderrr/index.php`
  - `action=change_mobile`

Local clean routes:

- `POST /api/auth/check`
- `POST /api/auth/send-otp`
- `POST /api/auth/verify-otp`
- `POST /api/auth/logout`

Demo OTP: `123456`

To use your authorized live backend instead of the local demo OTP, run:

```sh
npm run dev:live
```

That starts the same UI but forwards captured-style `/fast_orderrr/index.php` and `/fast_orderrr/home.php` requests to `https://codesnation.xyz`. Remote cookies are kept only in server memory for the running process.

If the backend requires a key for new numbers, the exact captured flow is still `send_otp`; the only difference is the submitted form includes `access_key=<value>`. To keep the UI key-free while sending that backend field from the server, run:

```sh
LIVE_ACCESS_KEY=your_key npm run dev:live:key
```

## Home And Navigation

Captured-style route:

- `POST /fast_orderrr/home.php`
  - `action=nav_home`
  - `action=nav_shop`
  - `action=nav_cart`
  - `action=nav_orders`
  - `action=nav_account`
  - `action=nav_addresses`
  - `action=nav_addAddress`
  - `action=nav_bindEmail`

Local clean route:

- `POST /api/session/view`

## Shop

Captured-style route:

- `POST /fast_orderrr/home.php`
  - `action=search`
  - `q=<query>`
  - `category=<category>`
- `POST /fast_orderrr/home.php`
  - `action=add_product_url`
  - `product_url=<url>`
  - `qty=<qty>`

Local clean routes:

- `GET /api/products?q=<query>&category=<category>`
- Product URL add is implemented through the captured-style `home.php` action.

No separate BigBasket product API was visible in the captured traffic. The project follows that pattern: BigBasket URLs/assets can be submitted, then the app creates/handles the shopping item internally through `home.php`.

## Cart

Captured-style route:

- `POST /fast_orderrr/home.php`
  - `action=add_to_cart`
  - `product_id=<id>`
  - `qty=<qty>`
- `POST /fast_orderrr/home.php`
  - `action=update_qty`
  - `product_id=<id>`
  - `qty=<qty>`
- `POST /fast_orderrr/home.php`
  - `action=remove_item`
  - `product_id=<id>`

Local clean routes:

- `POST /api/cart/add`
- `POST /api/cart/update`
- `POST /api/cart/clear`

## Account, Address, Orders

Captured-style route:

- `POST /fast_orderrr/home.php`
  - `action=save_address`
  - address form fields
- `POST /fast_orderrr/home.php`
  - `action=check_bbnow`
  - `lat=<latitude>`
  - `lng=<longitude>`
- `POST /fast_orderrr/home.php`
  - `action=bind_email`
  - `email=<email>`
- `POST /fast_orderrr/home.php`
  - `action=place_order`
- `POST /fast_orderrr/home.php`
  - `action=logout`

Local clean routes:

- `POST /api/address/save`
- `POST /api/address/delete`
- `POST /api/bbnow/check`
- `POST /api/user/bind-email`
- `POST /api/order/place`

## Implemented UI Sections

- Phone login
- Send OTP
- Verify OTP
- Home shopping dashboard
- Delivery mode selector
- Cart summary
- Category rail
- Quick access grid
- Shop page
- Address selector strip
- Product URL add form
- Product search
- Product category filtering
- Product cards with discount, wishlist icon, rating, price, and add controls
- Cart page
- Checkout/order placement
- My Orders
- My Account
- BBNow delivery check
- Saved addresses
- Add address
- Bind email
- Side drawer
- Bottom navigation
