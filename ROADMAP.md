# StockRoom roadmap

## Done
- [x] Products CRUD with search and category filter
- [x] Inventory stats and low-stock badges
- [x] Shared modal for adding and editing products
- [x] UI polish pass
- [x] Restructure StockRoom into a Products feature with shared HTTP and UI

## Next (easy to hard)
- [x] 1. Validation: name not empty, price above 0, whole-number stock, no duplicate names
- [ ] 2. Sorting by name, price or stock
- [ ] 3. Category breakdown stats
- [ ] 4. Reorder list for low stock
- [ ] 5. Filters in the URL (?category=Audio&q=mouse)
- [ ] 6. Product images
- [ ] 7. Customer storefront with a cart
- [ ] 8. Orders and checkout (lowers stock)
- [ ] 9. Pagination
- [ ] 10. Unit tests for src/features/products/utils.ts
- [ ] 11. Swap json-server for my Laravel API
