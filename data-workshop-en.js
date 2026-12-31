/* Company workshop (EN) — Northbridge Trading Ltd. */
window.WORKSHOP_EN = {
 "company": {
  "name": "Northbridge Trading Ltd.",
  "activity": "Wholesale office supplies — Cairo branch (IFRS)",
  "period": "February 2026 (1–28 Feb)",
  "currency": "EGP",
  "vatRate": 0.14,
  "language": "en",
  "opening": {
   "date": "2026-02-01",
   "lines": [
    {
     "account": "1101 — Cash",
     "debit": 45000,
     "credit": 0
    },
    {
     "account": "1102 — Bank",
     "debit": 180000,
     "credit": 0
    },
    {
     "account": "1103 — Accounts Receivable",
     "debit": 60000,
     "credit": 0
    },
    {
     "account": "1104 — Inventory",
     "debit": 95000,
     "credit": 0
    },
    {
     "account": "1201 — Equipment",
     "debit": 240000,
     "credit": 0
    },
    {
     "account": "1203 — Accumulated Depreciation",
     "debit": 0,
     "credit": 48000
    },
    {
     "account": "2101 — Accounts Payable",
     "debit": 0,
     "credit": 52000
    },
    {
     "account": "2201 — Bank Loan",
     "debit": 0,
     "credit": 120000
    },
    {
     "account": "3101 — Share Capital",
     "debit": 0,
     "credit": 400000
    }
   ],
   "totals": {
    "debit": 620000,
    "credit": 620000
   }
  },
  "brief": "You are the new accountant at Northbridge Trading Ltd. One full month: 15 documents in order, from opening balances to month-end closing. Every document builds on the one before it."
 },
 "tasks": [
  {
   "id": "t01",
   "n": 1,
   "docTitle": "Purchase Invoice",
   "docDate": "2026-02-02",
   "docRef": "PI-2026-0201",
   "docLines": [
    "Vendor: Nile Paper Industries — 6th of October City",
    "Item: A4 copy paper (500 sheets/ream) — 600 × 100 = 60,000",
    "VAT 14% = 8,400",
    "Total due to vendor = 68,400",
    "Payment terms: net 30 days"
   ],
   "ask": "Record the purchase entry and recognise the liability to the vendor.",
   "debit": [
    {
     "account": "1104 — Inventory",
     "amount": 60000
    },
    {
     "account": "2103 — VAT Input",
     "amount": 8400
    }
   ],
   "credit": [
    {
     "account": "2101 — Accounts Payable",
     "amount": 68400
    }
   ],
   "explain": "Inventory (asset) increases → debit. VAT Input is recoverable → debit. The vendor is owed the gross amount → credit.",
   "wrong": [
    "Recording the full 68,400 as Inventory and dropping the VAT line.",
    "Crediting Cash although the invoice is on account."
   ],
   "lessonNum": 10,
   "doc": {
    "type": "invoice-purchase",
    "title": "PURCHASE INVOICE",
    "number": "PI-2026-0201",
    "date": "2026-02-02",
    "dueDate": "2026-03-04",
    "paymentTerms": "Net 30 days from invoice date",
    "seller": {
     "name": "Nile Paper Industries",
     "address": "Industrial Zone, 6th of October City",
     "taxId": "305-772-418",
     "phone": "+20 2 3820 1140"
    },
    "buyer": {
     "name": "Northbridge Trading Ltd.",
     "address": "14 Corniche El-Nil, Cairo, Egypt",
     "taxId": "417-628-905",
     "phone": "+20 2 2574 8890",
     "registration": "CR 88214 — Egypt Branch"
    },
    "items": [
     {
      "desc": "A4 copy paper — 500 sheets/ream",
      "qty": 600,
      "unit": "ream",
      "unitPrice": 100,
      "total": 60000
     }
    ],
    "labels": {
     "seller": "Vendor",
     "buyer": "Bill To",
     "item": "Item",
     "qty": "Qty",
     "unit": "Unit",
     "unitPrice": "Unit Price",
     "total": "Total"
    },
    "subtotalLabel": "Subtotal",
    "vatLabel": "VAT 14%",
    "totalLabel": "Total",
    "subtotal": 60000,
    "vatRate": "14%",
    "vat": 8400,
    "total": 68400,
    "status": {
     "label": "Unpaid",
     "paid": false
    },
    "approvedBy": "Finance Manager — J. Whitfield",
    "receivedBy": "Storekeeper — A. Mostafa",
    "stamp": "Vendor Stamp",
    "signature": "Vendor Signature"
   },
   "guide": {
    "steps": [
     "The date at the top is the entry date, not the payment date.",
     "Goods value before VAT goes to Inventory (debit).",
     "VAT goes to VAT Input (debit) because it is recoverable.",
     "The gross amount is owed to the vendor (credit).",
     "On account means no Cash and no Bank in this entry."
    ],
    "postingTip": "This entry is still in the journal — the ledger has not moved yet. Posting: Inventory value to the debit column of Inventory, VAT to the debit column of VAT Input, and the gross to the credit column of Accounts Payable."
   }
  },
  {
   "id": "t02",
   "n": 2,
   "docTitle": "Sales Invoice",
   "docDate": "2026-02-04",
   "docRef": "SI-2026-0301",
   "docLines": [
    "Customer: Cairo Office Solutions — Nasr City",
    "Item: A4 copy paper — 1,200 × 100 = 120,000",
    "VAT 14% = 16,800",
    "Total due from customer = 136,800",
    "Cost of goods sold = 72,000"
   ],
   "ask": "Record the sale and the cost of goods sold in the same document.",
   "debit": [
    {
     "account": "1103 — Accounts Receivable",
     "amount": 136800
    },
    {
     "account": "5101 — Cost of Goods Sold",
     "amount": 72000
    }
   ],
   "credit": [
    {
     "account": "4101 — Sales",
     "amount": 120000
    },
    {
     "account": "2102 — VAT Output",
     "amount": 16800
    },
    {
     "account": "1104 — Inventory",
     "amount": 72000
    }
   ],
   "explain": "Receivable is debited with the gross amount, Sales is credited with the net, VAT Output is credited. A second entry moves the cost out of Inventory into COGS.",
   "wrong": [
    "Skipping the COGS entry, which overstates both profit and inventory.",
    "Recording VAT as part of Sales."
   ],
   "lessonNum": 12,
   "doc": {
    "type": "invoice-sale",
    "title": "SALES INVOICE",
    "number": "SI-2026-0301",
    "date": "2026-02-04",
    "dueDate": "2026-03-06",
    "paymentTerms": "Net 30 days",
    "seller": {
     "name": "Northbridge Trading Ltd.",
     "address": "14 Corniche El-Nil, Cairo, Egypt",
     "taxId": "417-628-905",
     "phone": "+20 2 2574 8890",
     "registration": "CR 88214 — Egypt Branch"
    },
    "buyer": {
     "name": "Cairo Office Solutions",
     "address": "9 Makram Ebeid St., Nasr City, Cairo",
     "taxId": "226-455-731",
     "phone": "+20 2 2274 5560"
    },
    "items": [
     {
      "desc": "A4 copy paper — 500 sheets/ream",
      "qty": 1200,
      "unit": "ream",
      "unitPrice": 100,
      "total": 120000
     }
    ],
    "labels": {
     "seller": "Vendor",
     "buyer": "Bill To",
     "item": "Item",
     "qty": "Qty",
     "unit": "Unit",
     "unitPrice": "Unit Price",
     "total": "Total"
    },
    "subtotalLabel": "Subtotal",
    "vatLabel": "VAT 14%",
    "totalLabel": "Total",
    "subtotal": 120000,
    "vatRate": "14%",
    "vat": 16800,
    "total": 136800,
    "costOfGoods": 72000,
    "status": {
     "label": "Unpaid — partial collection 40,000",
     "paid": false
    },
    "approvedBy": "Finance Manager — J. Whitfield",
    "receivedBy": "Received by: Cairo Office Solutions",
    "stamp": "Northbridge Stamp",
    "signature": "Authorised Signature"
   },
   "guide": {
    "steps": [
     "The date is the sale date; revenue is recognised then, not on collection.",
     "The customer is debited with the invoice total.",
     "Sales is credited with the net amount and VAT Output is credited.",
     "Pull the item cost from the item card and post a second entry: COGS debit / Inventory credit.",
     "VAT is not revenue — it is held until remitted."
    ],
    "postingTip": "Posting: the gross to the debit column of Accounts Receivable, the net to the credit column of Sales, and VAT to the credit column of VAT Output."
   }
  },
  {
   "id": "t03",
   "n": 3,
   "docTitle": "Cash Receipt Voucher",
   "docDate": "2026-02-07",
   "docRef": "RC-2026-0021",
   "docLines": [
    "From: Cairo Office Solutions",
    "Amount: 40,000 in cash",
    "Against invoice: SI-2026-0301",
    "Customer balance after collection = 96,800"
   ],
   "ask": "Record the cash collection and reduce the receivable.",
   "debit": [
    {
     "account": "1101 — Cash",
     "amount": 40000
    }
   ],
   "credit": [
    {
     "account": "1103 — Accounts Receivable",
     "amount": 40000
    }
   ],
   "explain": "Cash increases (asset debit) and the receivable decreases (asset credit). Collection is not revenue — revenue was recognised on the sale date.",
   "wrong": [
    "Crediting Sales again, which double-counts revenue.",
    "Posting to Bank although the money came in cash."
   ],
   "lessonNum": 12,
   "doc": {
    "type": "receipt",
    "title": "CASH RECEIPT VOUCHER",
    "number": "RC-2026-0021",
    "date": "2026-02-07",
    "paymentTerms": "Payment on account",
    "from": {
     "name": "Cairo Office Solutions",
     "address": "9 Makram Ebeid St., Nasr City, Cairo",
     "taxId": "226-455-731",
     "phone": "+20 2 2274 5560"
    },
    "to": {
     "name": "Northbridge Trading Ltd.",
     "address": "14 Corniche El-Nil, Cairo, Egypt",
     "taxId": "417-628-905",
     "phone": "+20 2 2574 8890",
     "registration": "CR 88214 — Egypt Branch"
    },
    "method": "Cash — Cash account 1101",
    "amount": 40000,
    "labels": {
     "from": "Received From",
     "to": "Received By",
     "method": "Payment Method",
     "amount": "Amount",
     "against": "Against Invoice"
    },
    "againstInvoice": "SI-2026-0301",
    "remainingAfter": 96800,
    "status": {
     "label": "Collected",
     "paid": true
    },
    "approvedBy": "Finance Manager — J. Whitfield",
    "receivedBy": "Cashier — N. Farouk",
    "stamp": "Cashier Stamp",
    "signature": "Cashier Signature"
   },
   "guide": {
    "steps": [
     "Check which invoice the receipt settles.",
     "Cash received is debited to Cash.",
     "The customer balance falls by the same amount (credit).",
     "Do not touch Sales — revenue was recognised on the sale date.",
     "If collected into the bank, debit Bank instead of Cash."
    ],
    "postingTip": "Posting: the amount to the debit column of Cash and the credit column of Accounts Receivable. The customer balance falls and cash rises."
   }
  },
  {
   "id": "t04",
   "n": 4,
   "docTitle": "Cheque Deposit",
   "docDate": "2026-02-09",
   "docRef": "CH-2026-0091",
   "docLines": [
    "Drawer: Alexandria Retail Group",
    "Cheque No: 0091 — 30,000",
    "Bank: Banque du Caire — Alexandria",
    "Deposited to: CIB current account 7788-4412-0091",
    "Against: invoice issued in January 2026"
   ],
   "ask": "Record the cheque in the bank and reduce the receivable.",
   "debit": [
    {
     "account": "1102 — Bank",
     "amount": 30000
    }
   ],
   "credit": [
    {
     "account": "1103 — Accounts Receivable",
     "amount": 30000
    }
   ],
   "explain": "A cheque becomes money in the bank on the deposit date, not the date it was received. The customer's balance falls by the same amount.",
   "wrong": [
    "Recording the cheque in Cash, which overstates the cash box.",
    "Treating it as new revenue instead of a collection."
   ],
   "lessonNum": 17,
   "doc": {
    "type": "cheque",
    "title": "CHEQUE — DEPOSIT SLIP",
    "number": "CH-2026-0091",
    "date": "2026-02-09",
    "dueDate": "2026-02-09",
    "paymentTerms": "Deposited same day — under collection",
    "chequeNo": "0091",
    "bank": "Banque du Caire — Alexandria Branch",
    "drawer": {
     "name": "Alexandria Retail Group",
     "address": "22 El-Horreya Rd., Alexandria",
     "taxId": "118-903-266",
     "phone": "+20 3 4870 220"
    },
    "drawee": {
     "name": "Northbridge Trading Ltd.",
     "address": "14 Corniche El-Nil, Cairo, Egypt",
     "taxId": "417-628-905",
     "phone": "+20 2 2574 8890",
     "registration": "CR 88214 — Egypt Branch"
    },
    "labels": {
     "payTo": "Pay to the order of",
     "amountWords": "Amount in words",
     "chequeNo": "Cheque No",
     "bank": "Bank",
     "drawee": "Drawee",
     "drawer": "Drawer"
    },
    "amount": 30000,
    "amountWords": "Thirty thousand Egyptian pounds only",
    "depositAccount": "CIB — Current 7788-4412-0091",
    "againstInvoice": "January 2026 invoice",
    "status": {
     "label": "Deposited — under collection",
     "paid": true
    },
    "approvedBy": "Finance Manager — J. Whitfield",
    "stamp": "Banque du Caire Stamp",
    "signature": "Drawer Signature"
   },
   "guide": {
    "steps": [
     "The deposit date is the entry date, not the date the cheque was received.",
     "Bank is debited with the cheque value.",
     "The customer is credited with the same amount.",
     "If the cheque bounces later, reverse it: Bank credit, customer debit."
    ],
    "postingTip": "Posting: the amount to the debit column of Bank and the credit column of Accounts Receivable. If the cheque bounces, reverse the posting."
   }
  },
  {
   "id": "t05",
   "n": 5,
   "docTitle": "Payment Voucher — Cheque",
   "docDate": "2026-02-11",
   "docRef": "PV-2026-0012",
   "docLines": [
    "Payee: Nile Paper Industries",
    "Amount: 50,000 by cheque",
    "Bank: CIB — Garden City, cheque No 000731",
    "Against invoice: PI-2026-0201",
    "Vendor balance after payment = 18,400"
   ],
   "ask": "Record the payment and reduce both the payable and the bank.",
   "debit": [
    {
     "account": "2101 — Accounts Payable",
     "amount": 50000
    }
   ],
   "credit": [
    {
     "account": "1102 — Bank",
     "amount": 50000
    }
   ],
   "explain": "Payables are debited when settled and Bank is credited. Settlement is not an expense — it is the discharge of a liability.",
   "wrong": [
    "Recording the payment as an expense, which cuts profit for no reason.",
    "Taking it from Cash although the payment was by cheque."
   ],
   "lessonNum": 10,
   "doc": {
    "type": "payment-voucher",
    "title": "PAYMENT VOUCHER",
    "number": "PV-2026-0012",
    "date": "2026-02-11",
    "dueDate": "2026-02-11",
    "paymentTerms": "Partial settlement of vendor balance",
    "payee": {
     "name": "Nile Paper Industries",
     "address": "Industrial Zone, 6th of October City",
     "taxId": "305-772-418",
     "phone": "+20 2 3820 1140"
    },
    "payer": {
     "name": "Northbridge Trading Ltd.",
     "address": "14 Corniche El-Nil, Cairo, Egypt",
     "taxId": "417-628-905",
     "phone": "+20 2 2574 8890",
     "registration": "CR 88214 — Egypt Branch"
    },
    "method": "Cheque",
    "labels": {
     "payee": "Payee",
     "method": "Payment Method",
     "chequeNo": "Cheque No",
     "bank": "Bank",
     "amount": "Amount",
     "against": "Against Invoice"
    },
    "chequeNo": "000731",
    "bank": "CIB — Garden City Branch",
    "amount": 50000,
    "againstInvoice": "PI-2026-0201",
    "supplierBalanceAfter": 18400,
    "status": {
     "label": "Paid",
     "paid": true
    },
    "approvedBy": "Finance Manager — J. Whitfield",
    "receivedBy": "Received by: Nile Paper Industries",
    "stamp": "Northbridge Stamp",
    "signature": "Authorised Signature"
   },
   "guide": {
    "steps": [
     "Read the voucher: who is paid and by which method.",
     "Accounts Payable is debited as the liability falls.",
     "Bank or Cash is credited depending on the payment method.",
     "Settlement is not an expense.",
     "For a partial payment, the remaining balance stays on the vendor account."
    ],
    "postingTip": "Posting: the amount to the debit column of Accounts Payable (liability down) and the credit column of Bank. The vendor balance is recalculated after each payment."
   }
  },
  {
   "id": "t06",
   "n": 6,
   "docTitle": "Rent Invoice",
   "docDate": "2026-02-13",
   "docRef": "EXP-2026-0011",
   "docLines": [
    "Landlord: Mr. Sherif Nabil",
    "Service: Office rent — 14 Corniche El-Nil, Cairo",
    "Period: February 2026",
    "Amount: 15,000 paid from bank",
    "VAT: exempt"
   ],
   "ask": "Record the rent expense paid from the bank.",
   "debit": [
    {
     "account": "5102 — Rent Expense",
     "amount": 15000
    }
   ],
   "credit": [
    {
     "account": "1102 — Bank",
     "amount": 15000
    }
   ],
   "explain": "Rent is consumed within the month, so it is an expense: debit expense, credit bank.",
   "wrong": [
    "Capitalising it as an asset because the amount is large.",
    "Posting it to Accounts Payable instead of an expense."
   ],
   "lessonNum": 5,
   "doc": {
    "type": "expense-invoice",
    "title": "RENT INVOICE",
    "number": "EXP-2026-0011",
    "date": "2026-02-13",
    "dueDate": "2026-02-13",
    "paymentTerms": "Due at the start of the month",
    "vendor": {
     "name": "Property Owner — Mr. Sherif Nabil",
     "address": "14 Corniche El-Nil, Cairo",
     "taxId": "—",
     "phone": "+20 100 771 4402"
    },
    "buyer": {
     "name": "Northbridge Trading Ltd.",
     "address": "14 Corniche El-Nil, Cairo, Egypt",
     "taxId": "417-628-905",
     "phone": "+20 2 2574 8890",
     "registration": "CR 88214 — Egypt Branch"
    },
    "service": "Office rent — 14 Corniche El-Nil, Cairo",
    "period": "February 2026",
    "items": [
     {
      "desc": "Office rent — February 2026",
      "qty": 1,
      "unit": "month",
      "unitPrice": 15000,
      "total": 15000
     }
    ],
    "labels": {
     "seller": "Landlord",
     "buyer": "Tenant",
     "item": "Description",
     "qty": "Qty",
     "unit": "Unit",
     "unitPrice": "Unit Price",
     "total": "Total"
    },
    "subtotalLabel": "Subtotal",
    "vatLabel": "VAT",
    "totalLabel": "Total",
    "subtotal": 15000,
    "vatRate": "Exempt",
    "vat": 0,
    "total": 15000,
    "status": {
     "label": "Paid — bank transfer",
     "paid": true
    },
    "approvedBy": "Finance Manager — J. Whitfield",
    "receivedBy": "Bank transfer — CIB",
    "stamp": "Landlord Stamp",
    "signature": "Landlord Signature"
   },
   "guide": {
    "steps": [
     "The date and period tell you which month bears the expense.",
     "The full amount is an expense (debit) on the right account.",
     "Credit Bank or Cash if it is paid.",
     "If unpaid, credit Accounts Payable instead."
    ],
    "postingTip": "Posting: the amount to the debit column of the expense account and the credit column of Bank. The expense account is cleared by the closing entry."
   }
  },
  {
   "id": "t07",
   "n": 7,
   "docTitle": "Purchase Invoice",
   "docDate": "2026-02-16",
   "docRef": "PI-2026-0214",
   "docLines": [
    "Vendor: Tech Supplies Egypt — Giza",
    "Items: toner cartridges 30 × 500 = 15,000 · archive files 500 × 20 = 10,000",
    "Subtotal 25,000 · VAT 14% = 3,500",
    "Total on account = 28,500"
   ],
   "ask": "Record the second purchase invoice; its VAT adds to the VAT Input already recorded.",
   "debit": [
    {
     "account": "1104 — Inventory",
     "amount": 25000
    },
    {
     "account": "2103 — VAT Input",
     "amount": 3500
    }
   ],
   "credit": [
    {
     "account": "2101 — Accounts Payable",
     "amount": 28500
    }
   ],
   "explain": "Same pattern as the first invoice: Inventory debit, VAT Input debit, vendor credited with the gross.",
   "wrong": [
    "Combining both invoices in one entry and losing each document's reference.",
    "Posting the VAT to VAT Output by mistake."
   ],
   "lessonNum": 11,
   "doc": {
    "type": "invoice-purchase",
    "title": "PURCHASE INVOICE",
    "number": "PI-2026-0214",
    "date": "2026-02-16",
    "dueDate": "2026-03-18",
    "paymentTerms": "Net 30 days",
    "seller": {
     "name": "Tech Supplies Egypt",
     "address": "5 Ahmed Orabi St., Mohandessin, Giza",
     "taxId": "559-341-802",
     "phone": "+20 2 3346 7712"
    },
    "buyer": {
     "name": "Northbridge Trading Ltd.",
     "address": "14 Corniche El-Nil, Cairo, Egypt",
     "taxId": "417-628-905",
     "phone": "+20 2 2574 8890",
     "registration": "CR 88214 — Egypt Branch"
    },
    "items": [
     {
      "desc": "Original laser toner cartridge",
      "qty": 30,
      "unit": "cartridge",
      "unitPrice": 500,
      "total": 15000
     },
     {
      "desc": "Reinforced archive files",
      "qty": 500,
      "unit": "file",
      "unitPrice": 20,
      "total": 10000
     }
    ],
    "labels": {
     "seller": "Vendor",
     "buyer": "Bill To",
     "item": "Item",
     "qty": "Qty",
     "unit": "Unit",
     "unitPrice": "Unit Price",
     "total": "Total"
    },
    "subtotalLabel": "Subtotal",
    "vatLabel": "VAT 14%",
    "totalLabel": "Total",
    "subtotal": 25000,
    "vatRate": "14%",
    "vat": 3500,
    "total": 28500,
    "status": {
     "label": "Unpaid",
     "paid": false
    },
    "approvedBy": "Finance Manager — J. Whitfield",
    "receivedBy": "Storekeeper — A. Mostafa",
    "stamp": "Vendor Stamp",
    "signature": "Vendor Signature"
   },
   "guide": {
    "steps": [
     "The date at the top is the entry date, not the payment date.",
     "Goods value before VAT goes to Inventory (debit).",
     "VAT goes to VAT Input (debit) because it is recoverable.",
     "The gross amount is owed to the vendor (credit).",
     "On account means no Cash and no Bank in this entry."
    ],
    "postingTip": "This entry is still in the journal — the ledger has not moved yet. Posting: Inventory value to the debit column of Inventory, VAT to the debit column of VAT Input, and the gross to the credit column of Accounts Payable."
   }
  },
  {
   "id": "t08",
   "n": 8,
   "docTitle": "Cash Sales Invoice",
   "docDate": "2026-02-19",
   "docRef": "SI-2026-0318",
   "docLines": [
    "Customer: Walk-in cash customer",
    "Item: A4 copy paper — 700 × 100 = 70,000",
    "VAT 14% = 9,800",
    "Cash received = 79,800",
    "Cost of goods sold = 42,000"
   ],
   "ask": "Record the cash sale and the cost entry.",
   "debit": [
    {
     "account": "1101 — Cash",
     "amount": 79800
    },
    {
     "account": "5101 — Cost of Goods Sold",
     "amount": 42000
    }
   ],
   "credit": [
    {
     "account": "4101 — Sales",
     "amount": 70000
    },
    {
     "account": "2102 — VAT Output",
     "amount": 9800
    },
    {
     "account": "1104 — Inventory",
     "amount": 42000
    }
   ],
   "explain": "Cash rises by the gross, Sales is credited with the net, VAT Output credited. Cost moves from Inventory to COGS in its own entry.",
   "wrong": [
    "Recording 79,800 as Sales, which inflates revenue by the VAT.",
    "Forgetting the cost entry, leaving Inventory overstated."
   ],
   "lessonNum": 12,
   "doc": {
    "type": "invoice-sale-cash",
    "title": "CASH SALES INVOICE",
    "number": "SI-2026-0318",
    "date": "2026-02-19",
    "dueDate": "2026-02-19",
    "paymentTerms": "Cash on sale",
    "seller": {
     "name": "Northbridge Trading Ltd.",
     "address": "14 Corniche El-Nil, Cairo, Egypt",
     "taxId": "417-628-905",
     "phone": "+20 2 2574 8890",
     "registration": "CR 88214 — Egypt Branch"
    },
    "buyer": {
     "name": "Walk-in Cash Customer",
     "address": "—",
     "taxId": "—",
     "phone": "—"
    },
    "items": [
     {
      "desc": "A4 copy paper — 500 sheets/ream",
      "qty": 700,
      "unit": "ream",
      "unitPrice": 100,
      "total": 70000
     }
    ],
    "labels": {
     "seller": "Vendor",
     "buyer": "Bill To",
     "item": "Item",
     "qty": "Qty",
     "unit": "Unit",
     "unitPrice": "Unit Price",
     "total": "Total"
    },
    "subtotalLabel": "Subtotal",
    "vatLabel": "VAT 14%",
    "totalLabel": "Total",
    "subtotal": 70000,
    "vatRate": "14%",
    "vat": 9800,
    "total": 79800,
    "costOfGoods": 42000,
    "status": {
     "label": "Paid — cash",
     "paid": true
    },
    "approvedBy": "Cashier — N. Farouk",
    "receivedBy": "Cashier — N. Farouk",
    "stamp": "Northbridge Stamp",
    "signature": "Cashier Signature"
   },
   "guide": {
    "steps": [
     "Cash sales are recorded on the sale date with Cash in the same entry.",
     "Cash is debited with the gross, Sales credited with the net.",
     "VAT Output is credited separately.",
     "The cost entry is separate: COGS debit / Inventory credit.",
     "Skipping the cost entry overstates both profit and inventory."
    ],
    "postingTip": "Posting: gross to Cash debit, net to Sales credit, VAT to VAT Output credit, and the cost to COGS debit and Inventory credit."
   }
  },
  {
   "id": "t09",
   "n": 9,
   "docTitle": "Payroll Sheet — February 2026",
   "docDate": "2026-02-22",
   "docRef": "PAY-2026-02",
   "docLines": [
    "Employees: 3",
    "Total net pay: 30,000",
    "Payment: bank transfer on 22 February",
    "Account: Salaries Expense 5103"
   ],
   "ask": "Record the payroll expense and the bank payment.",
   "debit": [
    {
     "account": "5103 — Salaries Expense",
     "amount": 30000
    }
   ],
   "credit": [
    {
     "account": "1102 — Bank",
     "amount": 30000
    }
   ],
   "explain": "Salaries are an expense of the month: debit Salaries Expense, credit Bank because the money left the account.",
   "wrong": [
    "Posting payroll to Accounts Payable as a liability when it is an expense of the period.",
    "Recording the expense without the payment, leaving Bank overstated."
   ],
   "lessonNum": 22,
   "doc": {
    "type": "payroll",
    "title": "PAYROLL SHEET",
    "number": "PAY-2026-02",
    "date": "2026-02-22",
    "dueDate": "2026-02-22",
    "paymentTerms": "Bank transfer on 22 February",
    "payer": {
     "name": "Northbridge Trading Ltd.",
     "address": "14 Corniche El-Nil, Cairo, Egypt",
     "taxId": "417-628-905",
     "phone": "+20 2 2574 8890",
     "registration": "CR 88214 — Egypt Branch"
    },
    "bank": {
     "name": "Commercial International Bank (CIB)",
     "branch": "Garden City Branch",
     "accountNo": "7788-4412-0091",
     "iban": "EG380010077884412009123456"
    },
    "labels": {
     "employee": "Employee",
     "role": "Job Title",
     "basic": "Basic",
     "allowances": "Allowances",
     "deductions": "Deductions",
     "net": "Net Pay",
     "total": "Total"
    },
    "employees": [
     {
      "name": "James Whitfield",
      "role": "Finance Manager",
      "basic": 14000,
      "allowances": 2000,
      "deductions": 1500,
      "net": 14500
     },
     {
      "name": "Mariam Adel",
      "role": "Accountant",
      "basic": 9000,
      "allowances": 1000,
      "deductions": 1000,
      "net": 9000
     },
     {
      "name": "Omar Khaled",
      "role": "Sales Executive",
      "basic": 5500,
      "allowances": 1500,
      "deductions": 500,
      "net": 6500
     }
    ],
    "totals": {
     "basic": 28500,
     "allowances": 4500,
     "deductions": 3000,
     "net": 30000
    },
    "status": {
     "label": "Paid",
     "paid": true
    },
    "approvedBy": "Finance Manager — J. Whitfield",
    "receivedBy": "Bank transfer — CIB",
    "stamp": "Northbridge Stamp",
    "signature": "Authorised Signature"
   },
   "guide": {
    "steps": [
     "Payroll is an expense of the month, not a distribution of profit.",
     "Total net pay is charged to Salaries Expense (debit).",
     "Withholdings sit in their own liability account until remitted.",
     "The bank payment reduces the bank (credit).",
     "Unpaid salaries credit Salaries Payable, not Bank."
    ],
    "postingTip": "Posting: total net pay to the debit column of Salaries Expense and the credit column of Bank. Any withholdings are posted to their own liability account."
   }
  },
  {
   "id": "t10",
   "n": 10,
   "docTitle": "Utility Invoice — Electricity & Water",
   "docDate": "2026-02-24",
   "docRef": "UTL-2026-0012",
   "docLines": [
    "Provider: Cairo Electricity & Water Co.",
    "Period: February 2026 consumption",
    "Electricity 6,000 + Water 1,500 = 7,500",
    "Paid from bank"
   ],
   "ask": "Record the utilities expense paid from the bank.",
   "debit": [
    {
     "account": "5104 — Utilities Expense",
     "amount": 7500
    }
   ],
   "credit": [
    {
     "account": "1102 — Bank",
     "amount": 7500
    }
   ],
   "explain": "Utilities are consumed monthly and charged to the month: debit expense, credit bank.",
   "wrong": [
    "Recording the bill as inventory or an asset because it is a service invoice.",
    "Charging it to Rent Expense."
   ],
   "lessonNum": 5,
   "doc": {
    "type": "utility-invoice",
    "title": "UTILITY INVOICE",
    "number": "UTL-2026-0012",
    "date": "2026-02-24",
    "dueDate": "2026-02-24",
    "paymentTerms": "Due on receipt",
    "vendor": {
     "name": "Cairo Electricity & Water Co.",
     "address": "Nasr City, Cairo",
     "taxId": "—",
     "phone": "121"
    },
    "buyer": {
     "name": "Northbridge Trading Ltd.",
     "address": "14 Corniche El-Nil, Cairo, Egypt",
     "taxId": "417-628-905",
     "phone": "+20 2 2574 8890",
     "registration": "CR 88214 — Egypt Branch"
    },
    "period": "February 2026 consumption",
    "items": [
     {
      "desc": "Electricity — office meter",
      "qty": 1,
      "unit": "bill",
      "unitPrice": 6000,
      "total": 6000
     },
     {
      "desc": "Water",
      "qty": 1,
      "unit": "bill",
      "unitPrice": 1500,
      "total": 1500
     }
    ],
    "labels": {
     "seller": "Provider",
     "buyer": "Bill To",
     "item": "Description",
     "qty": "Qty",
     "unit": "Unit",
     "unitPrice": "Unit Price",
     "total": "Total"
    },
    "subtotalLabel": "Subtotal",
    "vatLabel": "VAT",
    "totalLabel": "Total",
    "subtotal": 7500,
    "vatRate": "Exempt",
    "vat": 0,
    "total": 7500,
    "status": {
     "label": "Paid — bank",
     "paid": true
    },
    "approvedBy": "Finance Manager — J. Whitfield",
    "receivedBy": "Direct debit — bank account",
    "stamp": "Provider Stamp",
    "signature": "—"
   },
   "guide": {
    "steps": [
     "The period decides which month absorbs the cost.",
     "All lines are collected into Utilities Expense (debit).",
     "Credit Bank if paid, or Accounts Payable if on account.",
     "An exempt invoice has no VAT line at all."
    ],
    "postingTip": "Posting: the amount to the debit column of Utilities Expense and the credit column of Bank. It is closed with the other expenses at month end."
   }
  },
  {
   "id": "t11",
   "n": 11,
   "docTitle": "Bank Statement — February 2026",
   "docDate": "2026-02-26",
   "docRef": "BST-2026-02",
   "docLines": [
    "Account: CIB — Current 7788-4412-0091",
    "Opening balance 180,000",
    "Movements: cheque deposit 30,000 · cheque payment 50,000 · rent 15,000 · payroll 30,000 · utilities 7,500 · bank charges 1,500",
    "Closing balance 106,000",
    "Difference before adjustment: 1,500 (charges not recorded)"
   ],
   "ask": "Record the bank charges shown on the statement and reconcile the balance.",
   "debit": [
    {
     "account": "5107 — Bank Charges",
     "amount": 1500
    }
   ],
   "credit": [
    {
     "account": "1102 — Bank",
     "amount": 1500
    }
   ],
   "explain": "Bank charges are an expense of the company that the bank deducts directly. After the entry the ledger balance equals the statement balance.",
   "wrong": [
    "Forcing the balance by editing the ledger figure without an entry.",
    "Posting charges to Accounts Payable."
   ],
   "lessonNum": 17,
   "doc": {
    "type": "bank-statement",
    "title": "BANK STATEMENT",
    "number": "BST-2026-02",
    "date": "2026-02-26",
    "dueDate": "—",
    "paymentTerms": "—",
    "bank": {
     "name": "Commercial International Bank (CIB)",
     "branch": "Garden City Branch",
     "accountNo": "7788-4412-0091",
     "iban": "EG380010077884412009123456"
    },
    "accountHolder": {
     "name": "Northbridge Trading Ltd.",
     "address": "14 Corniche El-Nil, Cairo, Egypt",
     "taxId": "417-628-905",
     "phone": "+20 2 2574 8890",
     "registration": "CR 88214 — Egypt Branch"
    },
    "accountNo": "7788-4412-0091",
    "currency": "EGP",
    "labels": {
     "openingBalance": "Opening Balance",
     "date": "Date",
     "desc": "Description",
     "debit": "Debit",
     "credit": "Credit",
     "balance": "Balance",
     "closingBalance": "Closing Balance"
    },
    "openingBalance": 180000,
    "movements": [
     {
      "date": "2026-02-09",
      "desc": "Cheque deposit CH-2026-0091 — Alexandria Retail Group",
      "debit": 30000,
      "credit": 0,
      "balance": 210000
     },
     {
      "date": "2026-02-11",
      "desc": "Cheque 000731 — Nile Paper Industries",
      "debit": 0,
      "credit": 50000,
      "balance": 160000
     },
     {
      "date": "2026-02-13",
      "desc": "Transfer — February rent",
      "debit": 0,
      "credit": 15000,
      "balance": 145000
     },
     {
      "date": "2026-02-22",
      "desc": "Transfer — February payroll",
      "debit": 0,
      "credit": 30000,
      "balance": 115000
     },
     {
      "date": "2026-02-24",
      "desc": "Direct debit — electricity & water",
      "debit": 0,
      "credit": 7500,
      "balance": 107500
     },
     {
      "date": "2026-02-26",
      "desc": "Bank charges & account fees",
      "debit": 0,
      "credit": 1500,
      "balance": 106000
     }
    ],
    "closingBalance": 106000,
    "status": {
     "label": "Reconciled after recording bank charges",
     "paid": true
    },
    "approvedBy": "Finance Manager — J. Whitfield",
    "stamp": "CIB Stamp",
    "signature": "—"
   },
   "arHint": "تلميح: الفرق بين الكشف والدفاتر بيتصلح بقيد، مش بتعديل الرصيد بإيد.",
   "guide": {
    "steps": [
     "Compare the statement balance with the ledger Bank balance.",
     "Any movement on the statement not in the ledger needs an entry.",
     "Bank charges are an expense (debit) and reduce Bank (credit).",
     "After the entry the two balances must agree.",
     "If a difference remains, look for unpresented cheques or deposits in transit."
    ],
    "postingTip": "Posting: the charges to the debit column of Bank Charges and the credit column of Bank. After posting, the ledger balance equals the statement balance."
   }
  },
  {
   "id": "t12",
   "n": 12,
   "docTitle": "Depreciation Schedule — February 2026",
   "docDate": "2026-02-27",
   "docRef": "DEP-2026-02",
   "docLines": [
    "Asset: Equipment (1201) — cost 240,000",
    "Useful life: 8 years — Straight Line",
    "Annual depreciation 30,000",
    "Monthly = 30,000 ÷ 12 = 2,500"
   ],
   "ask": "Record the monthly depreciation entry.",
   "debit": [
    {
     "account": "5105 — Depreciation Expense",
     "amount": 2500
    }
   ],
   "credit": [
    {
     "account": "1203 — Accumulated Depreciation",
     "amount": 2500
    }
   ],
   "explain": "Depreciation Expense is debited and Accumulated Depreciation is credited. The accumulated account is a contra-asset, not an expense.",
   "wrong": [
    "Crediting the Equipment account directly instead of the accumulated account.",
    "Posting the full annual charge of 30,000 in one month."
   ],
   "lessonNum": 14,
   "doc": {
    "type": "depreciation-schedule",
    "title": "DEPRECIATION SCHEDULE",
    "number": "DEP-2026-02",
    "date": "2026-02-27",
    "dueDate": "2026-02-28",
    "paymentTerms": "—",
    "asset": {
     "name": "Equipment",
     "account": "1201 — Equipment",
     "cost": 240000,
     "startDate": "2024-02-01",
     "lifeYears": 8,
     "method": "Straight Line",
     "salvage": 0
    },
    "labels": {
     "cost": "Cost",
     "life": "Useful Life",
     "method": "Method",
     "annual": "Annual Depreciation",
     "monthly": "Monthly Depreciation",
     "accumulatedBefore": "Accumulated Depreciation (before)",
     "accumulatedAfter": "Accumulated Depreciation (after)",
     "bookValue": "Book Value (after)"
    },
    "annual": 30000,
    "monthly": 2500,
    "accumulatedBefore": 48000,
    "accumulatedAfter": 50500,
    "bookValueAfter": 189500,
    "status": {
     "label": "Posted",
     "paid": true
    },
    "approvedBy": "Finance Manager — J. Whitfield",
    "stamp": "—",
    "signature": "Accountant Signature"
   },
   "arHint": "تلميح: المجمع حساب مقابل للأصل، مش مصروف ومش خصم من الأصل مباشرة.",
   "guide": {
    "steps": [
     "Read cost, useful life and method from the schedule.",
     "Monthly charge = annual depreciation ÷ 12.",
     "Debit Depreciation Expense, credit Accumulated Depreciation.",
     "Accumulated Depreciation is a contra-asset, not an expense.",
     "Book value = cost − accumulated depreciation."
    ],
    "postingTip": "Posting: the monthly charge to the debit column of Depreciation Expense and the credit column of Accumulated Depreciation. The contra account grows and book value falls."
   }
  },
  {
   "id": "t13",
   "n": 13,
   "docTitle": "Inventory Count & Adjustment — 28 Feb",
   "docDate": "2026-02-28",
   "docRef": "ADJ-2026-0007",
   "docLines": [
    "Warehouse: Main — Cairo",
    "Book value before count 66,000 · counted value 61,800",
    "Shortage 4,200 (damage and loss)",
    "Charge to Inventory Shrinkage 5106"
   ],
   "ask": "Record the inventory adjustment.",
   "debit": [
    {
     "account": "5106 — Inventory Shrinkage",
     "amount": 4200
    }
   ],
   "credit": [
    {
     "account": "1104 — Inventory",
     "amount": 4200
    }
   ],
   "explain": "The gap between book and physical count is an expense (shrinkage), and Inventory is reduced to reality.",
   "wrong": [
    "Adjusting Inventory without an entry, leaving the difference dangling.",
    "Charging the shortage to Cost of Goods Sold."
   ],
   "lessonNum": 16,
   "doc": {
    "type": "inventory-count",
    "title": "INVENTORY COUNT SHEET",
    "number": "ADJ-2026-0007",
    "date": "2026-02-28",
    "dueDate": "2026-02-28",
    "paymentTerms": "—",
    "warehouse": "Main Warehouse — Cairo",
    "countedBy": "A. Mostafa + N. Farouk",
    "labels": {
     "item": "Item",
     "bookQty": "Book Qty",
     "countedQty": "Counted Qty",
     "diff": "Difference",
     "cost": "Unit Cost",
     "value": "Value",
     "bookValue": "Book Value",
     "countedValue": "Counted Value",
     "loss": "Total Loss"
    },
    "items": [
     {
      "desc": "A4 paper — ream",
      "bookQty": 400,
      "countedQty": 380,
      "diff": 20,
      "cost": 100,
      "value": 2000
     },
     {
      "desc": "Laser toner — cartridge",
      "bookQty": 30,
      "countedQty": 26,
      "diff": 4,
      "cost": 500,
      "value": 2000
     },
     {
      "desc": "Archive files — file",
      "bookQty": 100,
      "countedQty": 98,
      "diff": 2,
      "cost": 100,
      "value": 200
     }
    ],
    "bookValue": 66000,
    "countedValue": 61800,
    "totalLoss": 4200,
    "reason": "Damage and loss in handling — only items with differences listed",
    "status": {
     "label": "Approved",
     "paid": true
    },
    "approvedBy": "Count Committee",
    "stamp": "Northbridge Stamp",
    "signature": "Count Committee Signature"
   },
   "guide": {
    "steps": [
     "Compare book quantities with the physical count line by line.",
     "Difference × unit cost = value of the shortage.",
     "Debit Inventory Shrinkage, credit Inventory.",
     "If the count is higher than the books, the entry reverses.",
     "Record the reason on the count sheet, not in the journal."
    ],
    "postingTip": "Posting: the shortage value to the debit column of Inventory Shrinkage and the credit column of Inventory. Inventory after posting equals the physical count."
   }
  },
  {
   "id": "t14",
   "n": 14,
   "docTitle": "VAT Return — February 2026",
   "docDate": "2026-02-28",
   "docRef": "VAT-2026-02",
   "docLines": [
    "VAT Output (sales): 16,800 + 9,800 = 26,600",
    "VAT Input (purchases): 8,400 + 3,500 = 11,900",
    "Net payable = 14,700",
    "Due date: 15 March 2026"
   ],
   "ask": "Post the VAT settlement and recognise the amount due to the tax authority.",
   "debit": [
    {
     "account": "2102 — VAT Output",
     "amount": 26600
    }
   ],
   "credit": [
    {
     "account": "2103 — VAT Input",
     "amount": 11900
    },
    {
     "account": "2105 — VAT Payable",
     "amount": 14700
    }
   ],
   "explain": "VAT Output is debited to clear it, VAT Input is credited to clear it, and the difference stays in VAT Payable as a liability.",
   "wrong": [
    "Paying the difference without an entry, leaving both VAT accounts open.",
    "Calculating VAT on gross amounts, which produces 26,600 payable."
   ],
   "lessonNum": 11,
   "doc": {
    "type": "vat-return",
    "title": "VAT RETURN",
    "number": "VAT-2026-02",
    "date": "2026-02-28",
    "dueDate": "2026-03-15",
    "paymentTerms": "Within 45 days from month end",
    "taxpayer": {
     "name": "Northbridge Trading Ltd.",
     "address": "14 Corniche El-Nil, Cairo, Egypt",
     "taxId": "417-628-905",
     "phone": "+20 2 2574 8890",
     "registration": "CR 88214 — Egypt Branch"
    },
    "labels": {
     "output": "VAT Output",
     "input": "VAT Input",
     "net": "Net Payable",
     "invoice": "Invoice",
     "amount": "Amount"
    },
    "output": [
     {
      "desc": "SI-2026-0301",
      "amount": 16800
     },
     {
      "desc": "SI-2026-0318",
      "amount": 9800
     }
    ],
    "input": [
     {
      "desc": "PI-2026-0201",
      "amount": 8400
     },
     {
      "desc": "PI-2026-0214",
      "amount": 3500
     }
    ],
    "outputTotal": 26600,
    "inputTotal": 11900,
    "netPayable": 14700,
    "status": {
     "label": "Payable — unpaid",
     "paid": false
    },
    "approvedBy": "Finance Manager — J. Whitfield",
    "stamp": "—",
    "signature": "Accountant Signature"
   },
   "arHint": "تلميح: المخرجات مدين والمدخلات دائن، والفرق هو اللي يفضل التزام.",
   "guide": {
    "steps": [
     "Add up VAT Output from the sales invoices.",
     "Add up VAT Input from the purchase invoices.",
     "The difference is payable to the tax authority (or recoverable).",
     "Debit VAT Output, credit VAT Input and credit VAT Payable.",
     "When it is paid: VAT Payable debit, Bank credit."
    ],
    "postingTip": "Posting: total output to the debit column of VAT Output, input to the credit column of VAT Input, and the difference to the credit column of VAT Payable."
   }
  },
  {
   "id": "t15",
   "n": 15,
   "docTitle": "Month-End Closing — February 2026",
   "docDate": "2026-02-28",
   "docRef": "CL-2026-02",
   "docLines": [
    "Close revenue: Sales 190,000",
    "Close expenses: 174,700",
    "Net profit = 190,000 − 174,700 = 15,300",
    "Transfer to Retained Earnings 3201"
   ],
   "ask": "Post the closing entry and transfer net profit to Retained Earnings.",
   "debit": [
    {
     "account": "4101 — Sales",
     "amount": 190000
    }
   ],
   "credit": [
    {
     "account": "5101 — Cost of Goods Sold",
     "amount": 114000
    },
    {
     "account": "5102 — Rent Expense",
     "amount": 15000
    },
    {
     "account": "5103 — Salaries Expense",
     "amount": 30000
    },
    {
     "account": "5104 — Utilities Expense",
     "amount": 7500
    },
    {
     "account": "5105 — Depreciation Expense",
     "amount": 2500
    },
    {
     "account": "5106 — Inventory Shrinkage",
     "amount": 4200
    },
    {
     "account": "5107 — Bank Charges",
     "amount": 1500
    },
    {
     "account": "3201 — Retained Earnings",
     "amount": 15300
    }
   ],
   "explain": "Revenue is closed by a debit and expenses by credits; the difference is net profit taken to equity. After this entry every P&L account is zero.",
   "wrong": [
    "Closing revenue only and forgetting expenses, which invents profit.",
    "Transferring profit to Share Capital instead of Retained Earnings."
   ],
   "lessonNum": 21,
   "doc": {
    "type": "closing",
    "title": "MONTH-END CLOSING ENTRY",
    "number": "CL-2026-02",
    "date": "2026-02-28",
    "dueDate": "—",
    "paymentTerms": "—",
    "labels": {
     "revenue": "Revenue",
     "expenses": "Expenses",
     "netProfit": "Net Profit",
     "retainedBefore": "Retained Earnings (before)",
     "retainedAfter": "Retained Earnings (after)"
    },
    "revenue": {
     "account": "4101 — Sales",
     "amount": 190000
    },
    "expenses": [
     {
      "account": "5101 — Cost of Goods Sold",
      "amount": 114000
     },
     {
      "account": "5102 — Rent Expense",
      "amount": 15000
     },
     {
      "account": "5103 — Salaries Expense",
      "amount": 30000
     },
     {
      "account": "5104 — Utilities Expense",
      "amount": 7500
     },
     {
      "account": "5105 — Depreciation Expense",
      "amount": 2500
     },
     {
      "account": "5106 — Inventory Shrinkage",
      "amount": 4200
     },
     {
      "account": "5107 — Bank Charges",
      "amount": 1500
     }
    ],
    "expensesTotal": 174700,
    "netProfit": 15300,
    "retainedBefore": 0,
    "retainedAfter": 15300,
    "status": {
     "label": "Closed",
     "paid": true
    },
    "approvedBy": "Finance Manager — J. Whitfield",
    "stamp": "Northbridge Stamp",
    "signature": "Authorised Signature"
   },
   "arHint": "تلميح: الإيراد يتقفل مدين والمصروفات دائنة، والفرق يروح أرباح محتجزة.",
   "guide": {
    "steps": [
     "Close revenue with a debit.",
     "Close every expense with a credit.",
     "The difference is net profit and goes to Retained Earnings.",
     "After the entry every P&L account is zero.",
     "If it is a loss, the entry flips: Retained Earnings is debited."
    ],
    "postingTip": "Posting: revenue to the debit column of Sales, each expense to the credit column of its account, and the difference to the credit column of Retained Earnings. Those accounts then close."
   }
  }
 ],
 "closing": {
  "trialBalance": [
   {
    "account": "1101 — Cash",
    "debit": 164800,
    "credit": 0
   },
   {
    "account": "1102 — Bank",
    "debit": 106000,
    "credit": 0
   },
   {
    "account": "1103 — Accounts Receivable",
    "debit": 126800,
    "credit": 0
   },
   {
    "account": "1104 — Inventory",
    "debit": 61800,
    "credit": 0
   },
   {
    "account": "1201 — Equipment",
    "debit": 240000,
    "credit": 0
   },
   {
    "account": "1203 — Accumulated Depreciation",
    "debit": 0,
    "credit": 50500
   },
   {
    "account": "2101 — Accounts Payable",
    "debit": 0,
    "credit": 98900
   },
   {
    "account": "2201 — Bank Loan",
    "debit": 0,
    "credit": 120000
   },
   {
    "account": "3101 — Share Capital",
    "debit": 0,
    "credit": 400000
   },
   {
    "account": "5101 — Cost of Goods Sold",
    "debit": 114000,
    "credit": 0
   },
   {
    "account": "4101 — Sales",
    "debit": 0,
    "credit": 190000
   },
   {
    "account": "5102 — Rent Expense",
    "debit": 15000,
    "credit": 0
   },
   {
    "account": "5103 — Salaries Expense",
    "debit": 30000,
    "credit": 0
   },
   {
    "account": "5104 — Utilities Expense",
    "debit": 7500,
    "credit": 0
   },
   {
    "account": "5107 — Bank Charges",
    "debit": 1500,
    "credit": 0
   },
   {
    "account": "5105 — Depreciation Expense",
    "debit": 2500,
    "credit": 0
   },
   {
    "account": "5106 — Inventory Shrinkage",
    "debit": 4200,
    "credit": 0
   },
   {
    "account": "2105 — VAT Payable",
    "debit": 0,
    "credit": 14700
   }
  ],
  "trialTotals": {
   "debit": 874100,
   "credit": 874100
  },
  "incomeStatement": [
   {
    "label": "Sales (4101)",
    "amount": 190000
   },
   {
    "label": "Cost of Goods Sold (5101)",
    "amount": -114000
   },
   {
    "label": "Gross Profit",
    "amount": 76000,
    "total": true
   },
   {
    "label": "5102 — Rent Expense",
    "amount": -15000
   },
   {
    "label": "5103 — Salaries Expense",
    "amount": -30000
   },
   {
    "label": "5104 — Utilities Expense",
    "amount": -7500
   },
   {
    "label": "5105 — Depreciation Expense",
    "amount": -2500
   },
   {
    "label": "5106 — Inventory Shrinkage",
    "amount": -4200
   },
   {
    "label": "5107 — Bank Charges",
    "amount": -1500
   },
   {
    "label": "Total Operating Expenses",
    "amount": -60700,
    "total": true
   },
   {
    "label": "Net Profit",
    "amount": 15300,
    "total": true
   }
  ],
  "balanceSheet": [
   {
    "label": "Assets",
    "amount": 648900,
    "total": true
   },
   {
    "label": "1101 — Cash",
    "amount": 164800,
    "indent": 1
   },
   {
    "label": "1102 — Bank",
    "amount": 106000,
    "indent": 1
   },
   {
    "label": "1103 — Accounts Receivable",
    "amount": 126800,
    "indent": 1
   },
   {
    "label": "1104 — Inventory",
    "amount": 61800,
    "indent": 1
   },
   {
    "label": "1201 — Equipment",
    "amount": 240000,
    "indent": 1
   },
   {
    "label": "1203 — Accumulated Depreciation",
    "amount": -50500,
    "indent": 1
   },
   {
    "label": "Liabilities",
    "amount": 233600,
    "total": true
   },
   {
    "label": "2101 — Accounts Payable",
    "amount": 98900,
    "indent": 1
   },
   {
    "label": "2105 — VAT Payable",
    "amount": 14700,
    "indent": 1
   },
   {
    "label": "2201 — Bank Loan",
    "amount": 120000,
    "indent": 1
   },
   {
    "label": "Equity",
    "amount": 415300,
    "total": true
   },
   {
    "label": "3101 — Share Capital",
    "amount": 400000,
    "indent": 1
   },
   {
    "label": "3201 — Retained Earnings",
    "amount": 15300,
    "indent": 1
   },
   {
    "label": "Total Liabilities + Equity",
    "amount": 648900,
    "total": true
   }
  ],
  "note": "Trial balance before the closing entry (28 Feb). Income statement and balance sheet are after closing; the balance sheet balances: Assets = Liabilities + Equity."
 },
 "postingGuide": {
  "title": "Posting from scratch",
  "steps": [
   "Posting is what turns a journal entry into a ledger movement: each line moves from the journal into its own account.",
   "Before posting, pick the right account from the chart of accounts: assets increase on the debit side, liabilities on the credit side, expenses debit, revenue credit.",
   "Write the debit line first and the credit line under it, then a one-line narration.",
   "Check that total debits equal total credits before you post; if not, stop.",
   "Post each line: debit amount into the debit column of its account, credit amount into the credit column.",
   "Recompute the balance after every movement: balance = debits − credits, and note its direction.",
   "Prove it with a trial balance: total debits must equal total credits. If only one side was posted, the gap equals that amount.",
   "If you posted to the wrong account, do not delete: post a reversing entry and leave the audit trail."
  ]
 }
};
