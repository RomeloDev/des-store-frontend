# StockRoom MVP roadmap

StockRoom is a dealership storefront and staff inventory dashboard for one pilot
branch. Shoppers buy appliances through checkout and send inquiries about
motorcycles and Bajaj models. Staff manage the shared catalog, stock, orders, and
inquiries.

For the first release, use one staff role, guest checkout, and cash on delivery.
The MVP is complete when staff can fulfill or cancel an appliance order and see
the correct stock count in Inventory, and can follow up on a motorcycle or Bajaj
inquiry without changing stock.

## Pages

| Page | Audience | What they can do |
| --- | --- | --- |
| `/` | Shoppers | Browse featured collections, promotions, and links to products and company information. |
| `/appliances` | Shoppers | Browse the Air Conditioning collection from the Laravel catalog. |
| `/store` | Shoppers | Browse appliances, motorcycles, and Bajaj models. Search and filter by product kind or brand. |
| `/store/[id]` | Shoppers | See product details and availability. Add an in-stock appliance to the cart or start a vehicle inquiry. |
| `/cart` | Shoppers | Review appliances, change quantities, and remove items. |
| `/checkout` | Shoppers | Enter delivery details, place a cash-on-delivery appliance order, and see its reference number. |
| `/inventory` | Staff | List, add, edit, and archive products. Sell or restock units and see low-stock products. |
| `/panel/inventory` | Staff and admins | View live stock by branch, page through inventory records, and adjust quantities. |
| `/panel/orders` | Staff and admins | List orders, view order details, and mark pending orders fulfilled or canceled. |
| `/panel/inquiries` | Staff and admins | Read paginated motorcycle and Bajaj inquiries and update their status. |
| `/cms` | Staff | Manage and publish homepage content. |

## Already built
- [x] Products CRUD with search and category filter
- [x] Inventory stats and low-stock badges
- [x] Shared modal for adding and editing products
- [x] UI polish pass
- [x] Restructure StockRoom into a Products feature with shared HTTP and UI
- [x] Product validation helper and Add form validation

## Build in this order

### 1. Build the homepage, then connect the product types

- [x] Build the homepage UI first with sample content, category links, a featured
  carousel, and a company footer.
- [x] Add a scrolling brand strip using the supplied logo assets.
- [x] Load top-level navigation and the Appliances submenu from Laravel.
- [x] Show Window Type and Split Type in the Air Conditioning submenu.
- [x] Load Air Conditioning product cards on the Appliances page from Laravel.
- [x] Show the latest published products from Laravel by main category on the homepage.
- [x] Make the current Inventory page available at `/inventory`.

- [ ] Define a storefront product that builds on the existing Product type with
  a brand, SKU, and kind. Use three kinds: appliance, motorcycle, and Bajaj. A
  SKU is a short code staff use to identify a product or model.
- [ ] Write a helper that returns the available action for a product: checkout
  for an appliance with stock, sold out for an appliance with zero stock, or
  inquiry for either vehicle kind.
- [ ] Test the helper with a few sample products. Use sample data for
  `/store/[id]` so the existing Inventory forms can continue to use their
  current product data during this lesson.
- [ ] Show name, brand, SKU, price, availability, and the action label on the
  detail page. Connect the action to the cart or inquiry form in later milestones.

Try one appliance with stock, one sold-out appliance, one motorcycle, and one
Bajaj model. A vehicle with zero recorded stock should still allow an inquiry.

### 2. Connect the Store and Inventory

- [ ] Wire the existing validation into Edit. Check that a product can keep its own
  name and that it cannot take another product's name.
- [ ] Keep save errors visible in the product form so staff can correct them or retry.
- [ ] Add sorting by name, price, or stock. Test sorting and the existing product
  validation with a few small examples.

- [ ] Update sample product records and the Inventory form to support the new
  storefront fields. Use the same saved product records for Store and Inventory.
- [ ] Build a catalog grid at `/store` with search, kind and brand filters, and a
  clear empty state. Link cards to their detail pages and make Store the default
  landing page.

Try it by changing a product's price or stock in Inventory and checking the Store.

### 3. Build the appliance cart

- [x] Add a product, list cart items, change a quantity, and remove an item. Those are
  the same four CRUD operations you already know.
- [x] Require an in-stock branch for appliances. Keep the inquiry action available
  for motorcycles and Bajaj models.
- [x] Share the cart between the drawer and cart page using a guest cookie and a Laravel cart.
- [x] Show the subtotal, apply or remove a fixed-amount coupon, and prevent checkout
  with an empty or unavailable cart.

Try it by adding the same product twice. It should appear on one line with quantity
two. Leaving a cart open leaves the available stock unchanged.

### 4. Move product data and staff access to Laravel

- [x] Add the shared panel shell with team sign-in and a permission-based sidebar.

- [ ] Replace json-server for product reads and writes and apply product validation
  in Laravel.
- [ ] Add staff sign-in and enforce access on Inventory, Orders, Inquiries, and
  their staff API actions. Keep Store, guest checkout, and inquiry submission
  available to shoppers.
- [ ] Add product archiving. Archived products disappear from Store and can be
  restored by staff.

Try it by browsing the store as a guest, then signing in as staff to edit or
archive a product. [Laravel authorization guide](https://laravel.com/docs/13.x/authorization)

### 5. Create appliance orders at checkout

- [x] Collect the buyer's name, phone number, and delivery address. Show a reference
  number after the order is saved.
- [x] Have Laravel accept appliance items only and check current prices and stock
  before saving. Show shoppers a message if the price or availability changed
  while the item was in their cart.
- [x] Create the order, save each line's purchase price, and deduct stock in one
  database transaction. A transaction lets these changes succeed or fail together.
- [x] Disable the submit button while saving and make a repeated checkout submission
  return the same order rather than create a second one.

Try it with one unit left and two shoppers trying to order it. Only one order
should succeed. [Laravel transaction guide](https://laravel.com/docs/13.x/database#database-transactions)

### 6. Finish the staff Orders page

- [x] List paginated orders for staff and admins.
- [x] Open an order to see its saved items and delivery details.
- [x] Filter orders by status.
- [x] Allow staff with permission to fulfill a **Pending** order. Checkout has
  already deducted stock, so fulfillment leaves it as-is.
- [x] Allow staff to cancel a **Pending** order and restore its stock once.
- [ ] Verify the full flow on desktop and mobile, including sold-out products, failed
  checkout, and cancellation.

Try it by placing an order for two units from a product with five. Inventory should
show three. Cancel the order and confirm it returns to five. Place another order,
fulfill it, and confirm stock does not go down a second time.

### 7. Build staff Inventory

- [x] List live Laravel inventory in the staff panel with a branch filter and pagination.
- [x] Let staff adjust quantities and detect when the current count differs from the one they opened the form with.

### 8. Add vehicle inquiries

- [x] Create an inquiry from a motorcycle or Bajaj product page with the shopper's
  name and at least one contact method (email or phone).
- [x] Add a paginated Inquiries list where staff can view the product, contact details, message, and status.
- [x] Let staff move an inquiry from **New** to **Contacted** or **Closed**.
- [ ] Verify that submitting or closing an inquiry leaves the stock count the same.
  Also verify that checkout rejects a motorcycle or Bajaj product ID.

Try it by sending a motorcycle inquiry, opening it as staff, and marking it
contacted.

## Starter data

| Record | What it holds |
| --- | --- |
| Product | Existing ID, name, price, category, and stock. Add brand, SKU, and kind for the storefront, then an archive flag. |
| Cart item | Product ID and quantity. |
| Order | Reference number, delivery details, status, and total. |
| Order item | Order ID, product ID, product name at purchase, quantity, and unit price at purchase. |
| Inquiry | Product ID, shopper name, contact method and value, optional message, and status. |
| Homepage promotion | Title, description, image, button label and link, display order, and publication status. |

## CMS milestone

- [ ] Add a staff-only CMS for homepage promotions. Staff can create, edit,
  reorder, preview, publish, and unpublish slides.
- [x] Read published promotions from Laravel on the homepage.
- [ ] Extend the CMS to manage featured products, category highlights, and company
  information once promotion editing works end to end.

Try it by editing a draft promotion, previewing it, and publishing it. Confirm
the public homepage changes only after publication.

## After the MVP

- [ ] Add real product photos and detailed model specifications.
- [ ] Save filters in the URL and add API pagination as the catalog grows.
- [ ] Add a dedicated low-stock reorder list, category breakdowns, and stock history.
- [ ] Add online payments and shipping tracking when the shop needs them.
- [ ] Add customer accounts and order history when returning shoppers need them.
- [ ] Add branch selection, stock by branch, and an installment application flow.
