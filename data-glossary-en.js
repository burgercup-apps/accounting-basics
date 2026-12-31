/* Workshop glossary (EN) — Northbridge Trading Ltd. t إنجليزي، ar المقابل العربي، def تعريف إنجليزي، defAr تعريف عربي، ex مثال من الورشة، wrong أشهر غلطة */
window.GLOSSARY_EN = [
 {
  "t": "Tax Invoice",
  "ar": "فاتورة ضريبية",
  "def": "The official sales document showing goods, VAT and the total due.",
  "ex": "Delta issued SI-2026-0201: 90,000 + VAT 12,600 = 102,600.",
  "wrong": "The gross total is not revenue — VAT is held separately.",
  "ref": "invoice-sale",
  "defAr": "الفاتورة الضريبية: المستند الرسمي للبيع، فيه الأطراف والأرقام الضريبية والأصناف والضريبة والإجمالي."
 },
 {
  "t": "Bill To",
  "ar": "إلى السيد / الجهة المشترية",
  "def": "The party who must pay the invoice.",
  "ex": "SB-2026-0301 is billed to Cairo Office Solutions.",
  "wrong": "Posting the customer's name but the wrong tax ID.",
  "ref": "invoice",
  "defAr": "إلى السيد: الطرف اللي عليه يدفع الفاتورة."
 },
 {
  "t": "Item / Description",
  "ar": "البيان",
  "def": "The line describing what was sold or bought.",
  "ex": "A4 copy paper, 500 sheets per ream, 900 reams.",
  "wrong": "Writing only the product code so nobody can audit it.",
  "ref": "invoice",
  "defAr": "البيان: السطر اللي بيوصف الحاجة اللي اتباعت بكلام واضح مش كود بس."
 },
 {
  "t": "Qty",
  "ar": "الكمية",
  "def": "How many units the line covers.",
  "ex": "900 reams at 100 each = 90,000.",
  "wrong": "Mixing purchase units (cartons) with sales units (pieces).",
  "ref": "invoice",
  "defAr": "الكمية: عدد الوحدات في السطر، وبتتضرب في السعر تطلع قيمة السطر."
 },
 {
  "t": "Unit Price",
  "ar": "سعر الوحدة",
  "def": "The price of one unit before any discount and VAT.",
  "ex": "1,200 reams × 100 = 120,000.",
  "wrong": "Entering the line total in the unit price field.",
  "ref": "invoice",
  "defAr": "سعر الوحدة: سعر الوحدة قبل الخصم وقبل الضريبة."
 },
 {
  "t": "Subtotal",
  "ar": "الإجمالي قبل الضريبة",
  "def": "The sum of all lines before VAT.",
  "ex": "Subtotal 60,000 before VAT 8,400.",
  "wrong": "Using the gross total as the subtotal.",
  "ref": "invoice",
  "defAr": "الإجمالي قبل الضريبة: مجموع السطور قبل ما الضريبة تتضاف."
 },
 {
  "t": "VAT 14%",
  "ar": "ض.ق.م ١٤٪",
  "def": "Egyptian value added tax charged on the net amount.",
  "ex": "VAT on 60,000 is 8,400.",
  "wrong": "Calculating VAT on the gross, which double counts.",
  "ref": "invoice",
  "defAr": "ضريبة القيمة المضافة 14%: بتتحسب على الصافي مش على الإجمالي."
 },
 {
  "t": "Total",
  "ar": "الإجمالي",
  "def": "Subtotal plus VAT — the amount actually owed.",
  "ex": "68,400 is due to Nile Paper Industries.",
  "wrong": "Recording the total as revenue.",
  "ref": "invoice",
  "defAr": "الإجمالي: قبل الضريبة + الضريبة، وده اللي هيتدفع فعلًا."
 },
 {
  "t": "Due Date",
  "ar": "تاريخ الاستحقاق",
  "def": "The date the invoice must be paid by.",
  "ex": "PB-2026-0201 is due on 4 March 2026.",
  "wrong": "Using the invoice date as the due date.",
  "ref": "invoice",
  "defAr": "تاريخ الاستحقاق: آخر يوم للسداد، ومنه بيتحسب التأخير."
 },
 {
  "t": "Payment Terms",
  "ar": "شروط السداد",
  "def": "The agreed timing of payment, such as net 30 days.",
  "ex": "Net 30 days from invoice date.",
  "wrong": "Ignoring terms so the aging report lies.",
  "ref": "invoice",
  "defAr": "شروط السداد: اتفاق على ميعاد الدفع، زي صافي 30 يوم."
 },
 {
  "t": "Unpaid / Paid",
  "ar": "غير مسددة / مسددة",
  "def": "Whether the document has been settled.",
  "ex": "PB-2026-0214 shows Unpaid at month end.",
  "wrong": "Treating a posted invoice as paid.",
  "ref": "invoice",
  "defAr": "غير مسددة / مسددة: حالة المستند، مدفعش ولا اتدفع."
 },
 {
  "t": "Approved By",
  "ar": "اعتماد",
  "def": "The signature authorising the document.",
  "ex": "Approved by the Finance Manager, J. Whitfield.",
  "wrong": "Posting without any approval trail.",
  "ref": "document",
  "defAr": "اعتماد: توقيع المسؤول اللي أجاز المستند قبل الصرف."
 },
 {
  "t": "Received By",
  "ar": "المستلم",
  "def": "Who took delivery of the goods or the money.",
  "ex": "Received by the storekeeper, A. Mostafa.",
  "wrong": "Leaving it blank so nobody owns the receipt.",
  "ref": "document",
  "defAr": "المستلم: الشخص اللي استلم البضاعة أو الفلوس."
 },
 {
  "t": "Receipt Voucher",
  "ar": "إيصال تحصيل",
  "def": "A document proving money was received from a customer.",
  "ex": "RV-2026-0021: 40,000 cash from Cairo Office Solutions.",
  "wrong": "Recording it as new revenue.",
  "ref": "receipt",
  "defAr": "إيصال تحصيل: مستند بيثبت إن فلوس اتقبلت من عميل."
 },
 {
  "t": "Cheque",
  "ar": "شيك",
  "def": "A written order to a bank to pay a stated amount.",
  "ex": "Cheque 0091 for 30,000 from Alexandria Retail Group.",
  "wrong": "Recording it in Cash instead of Bank.",
  "ref": "cheque",
  "defAr": "شيك: أمر مكتوب للبنك يدفع مبلغ لطرف معين."
 },
 {
  "t": "Pay to the Order of",
  "ar": "يُدفع لأمر",
  "def": "The party named on the cheque who receives the money.",
  "ex": "Pay to the order of Northbridge Trading Ltd.",
  "wrong": "Naming a party that does not match the invoice.",
  "ref": "cheque",
  "defAr": "يُدفع لأمر: اسم الطرف اللي هيقبض الشيك."
 },
 {
  "t": "Amount in Words",
  "ar": "المبلغ بالحروف",
  "def": "The amount written out in words to prevent alteration.",
  "ex": "Thirty thousand Egyptian pounds only.",
  "wrong": "Words and figures that disagree.",
  "ref": "cheque",
  "defAr": "المبلغ بالحروف: المبلغ مكتوب بالكلام عشان محدش يعدّل الأرقام."
 },
 {
  "t": "Cheque No",
  "ar": "رقم الشيك",
  "def": "The unique number printed on the cheque.",
  "ex": "Cheque No 0091 deposited on 9 February.",
  "wrong": "Reusing the number in the ledger, so two cheques look like one.",
  "ref": "cheque",
  "defAr": "رقم الشيك: الرقم المطبوع عليه، وبيتسجل في الدفاتر عشان التتبع."
 },
 {
  "t": "Drawer / Drawee",
  "ar": "الساحب / المسحوب عليه",
  "def": "The drawer writes the cheque; the drawee is the bank that pays it.",
  "ex": "Drawer: Alexandria Retail Group. Drawee: Northbridge.",
  "wrong": "Swapping the two names.",
  "ref": "cheque",
  "defAr": "الساحب / المسحوب عليه: اللي كتب الشيك، والبنك اللي هيدفع."
 },
 {
  "t": "Bank Statement",
  "ar": "كشف البنك",
  "def": "The bank's own record of every movement on the account.",
  "ex": "CIB statement: opening 180,000, closing 106,000.",
  "wrong": "Assuming the statement always matches the ledger.",
  "ref": "bank",
  "defAr": "كشف البنك: سجل البنك لكل حركة على الحساب، من رصيد افتتاحي لختامي."
 },
 {
  "t": "Opening Balance",
  "ar": "رصيد افتتاحي",
  "def": "The balance at the start of the period.",
  "ex": "Bank opening balance 180,000 on 1 February.",
  "wrong": "Opening with last month's closing figure by mistake.",
  "ref": "bank",
  "defAr": "رصيد افتتاحي: رصيد الحساب في أول الفترة."
 },
 {
  "t": "Closing Balance",
  "ar": "رصيد ختامي",
  "def": "The balance at the end of the period.",
  "ex": "Closing balance 106,000 after all movements.",
  "wrong": "Forcing the ledger to the statement without an entry.",
  "ref": "bank",
  "defAr": "رصيد ختامي: رصيد الحساب في آخر الفترة، وبيقى افتتاحي للفترة اللي بعدها."
 },
 {
  "t": "Debit / Credit (bank)",
  "ar": "مدين / دائن (بنك)",
  "def": "In a bank statement, debit means money out and credit means money in.",
  "ex": "A 50,000 cheque payment is a debit on the statement.",
  "wrong": "Reading the bank's debit as the company's debit.",
  "ref": "bank",
  "defAr": "مدين / دائن في الكشف: عند البنك المدين خروج فلوس والدائن دخول."
 },
 {
  "t": "Balance",
  "ar": "الرصيد",
  "def": "The running amount after each movement.",
  "ex": "After the 7,500 utilities debit the balance is 107,500.",
  "wrong": "Adding movements to the wrong side.",
  "ref": "bank",
  "defAr": "الرصيد: المتبقي في الحساب بعد كل حركة."
 },
 {
  "t": "Bank Charges",
  "ar": "مصاريف بنكية",
  "def": "Fees the bank deducts for running the account.",
  "ex": "1,500 of charges posted on 26 February.",
  "wrong": "Ignoring them, so the reconciliation never closes.",
  "ref": "bank",
  "defAr": "مصاريف بنكية: عمولات بيخصمها البنك على إدارة الحساب، وبتتسجل مصروف."
 },
 {
  "t": "Reconciliation",
  "ar": "مطابقة",
  "def": "Making two independent records of the same balance agree.",
  "ex": "Statement 106,000 equals the ledger after the charges entry.",
  "wrong": "Editing the ledger to match instead of posting the difference.",
  "ref": "bank",
  "defAr": "مطابقة: مقارنة مصدرين مستقلين لنفس الرصيد لحد ما يتساووا."
 },
 {
  "t": "Payroll",
  "ar": "مسير الرواتب",
  "def": "The monthly sheet of salaries, allowances, deductions and net pay.",
  "ex": "PAY-2026-02 totals 30,000 net for three employees.",
  "wrong": "Treating payroll as a profit distribution.",
  "ref": "payroll",
  "defAr": "مسير الرواتب: ورقة الشهر اللي فيها الأساسي والبدلات والخصومات والصافي لكل موظف."
 },
 {
  "t": "Basic Salary",
  "ar": "الأساسي",
  "def": "The fixed part of pay before allowances.",
  "ex": "James Whitfield: basic 14,000.",
  "wrong": "Mixing basic with gross pay.",
  "ref": "payroll",
  "defAr": "الأساسي: الجزء الثابت من الأجر قبل البدلات."
 },
 {
  "t": "Allowances",
  "ar": "بدلات",
  "def": "Extra fixed amounts added to basic pay.",
  "ex": "2,000 housing and transport allowance.",
  "wrong": "Leaving allowances out of gross pay.",
  "ref": "payroll",
  "defAr": "بدلات: مبالغ ثابتة بتتضاف على الأساسي، زي المواصلات والسكن."
 },
 {
  "t": "Deductions",
  "ar": "خصومات",
  "def": "Amounts taken out of gross pay, such as tax and insurance.",
  "ex": "1,500 deducted from James Whitfield.",
  "wrong": "Charging employee deductions to the company as an expense.",
  "ref": "payroll",
  "defAr": "خصومات: مبالغ بتتشال من الإجمالي، زي الضريبة والتأمينات."
 },
 {
  "t": "Net Pay",
  "ar": "صافي الأجر",
  "def": "Gross pay minus deductions — what the employee receives.",
  "ex": "14,500 net for the Finance Manager.",
  "wrong": "Comparing net pay with gross and assuming money is missing.",
  "ref": "payroll",
  "defAr": "صافي الأجر: الإجمالي ناقص الخصومات، وده اللي بيوصل للموظف."
 },
 {
  "t": "Depreciation",
  "ar": "إهلاك",
  "def": "Spreading the cost of a fixed asset over the years it is used.",
  "ex": "240,000 over 8 years = 30,000 a year = 2,500 a month.",
  "wrong": "Expensing the whole asset in the purchase month.",
  "ref": "asset",
  "defAr": "إهلاك: توزيع تكلفة الأصل الثابت على سنين استخدامه."
 },
 {
  "t": "Accumulated Depreciation",
  "ar": "مجمع الإهلاك",
  "def": "The total depreciation charged on an asset since purchase.",
  "ex": "Accumulated 50,500 after February.",
  "wrong": "Treating it as an expense of the month.",
  "ref": "asset",
  "defAr": "مجمع الإهلاك: مجموع الإهلاك المتراكم على الأصل، وبيخصم من قيمته."
 },
 {
  "t": "Book Value",
  "ar": "القيمة الدفترية",
  "def": "Cost minus accumulated depreciation.",
  "ex": "240,000 − 50,500 = 189,500.",
  "wrong": "Using cost in the balance sheet after years of use.",
  "ref": "asset",
  "defAr": "القيمة الدفترية: تكلفة الأصل ناقص مجمع إهلاكه."
 },
 {
  "t": "Inventory Count",
  "ar": "الجرد الفعلي",
  "def": "Physically counting stock and comparing it with the books.",
  "ex": "Count found 61,800 against 66,000 on the books.",
  "wrong": "Counting part of the warehouse and generalising.",
  "ref": "inventory",
  "defAr": "الجرد الفعلي: عد البضاعة بالإيد ومقارنتها برصيد النظام."
 },
 {
  "t": "Inventory Shrinkage",
  "ar": "فروق الجرد",
  "def": "The value of stock missing between the books and the count.",
  "ex": "4,200 shortage charged to shrinkage.",
  "wrong": "Charging the shortage to cost of goods sold.",
  "ref": "inventory",
  "defAr": "فروق الجرد: قيمة العجز بين الدفاتر والجرد، وبتتحمل مصروف."
 },
 {
  "t": "VAT Return",
  "ar": "الإقرار الضريبي",
  "def": "The periodic filing of output VAT, input VAT and the net payable.",
  "ex": "26,600 output − 11,900 input = 14,700 payable.",
  "wrong": "Filing without matching the invoices.",
  "ref": "vat",
  "defAr": "الإقرار الضريبي: النموذج اللي بيجمع المخرجات والمدخلات ويطلع المستحق."
 },
 {
  "t": "VAT Input",
  "ar": "ض.ق.م مدخلات",
  "def": "VAT paid on purchases, recoverable against output VAT.",
  "ex": "8,400 on PB-2026-0201 debited to VAT Input.",
  "wrong": "Expensing it instead of recovering it.",
  "ref": "vat",
  "defAr": "ض.ق.م مدخلات: الضريبة اللي دفعتها على مشترياتك، وبتتخصم من المستحق."
 },
 {
  "t": "VAT Output",
  "ar": "ض.ق.م مخرجات",
  "def": "VAT charged on sales, owed to the tax authority.",
  "ex": "16,800 on SB-2026-0301 credited to VAT Output.",
  "wrong": "Treating it as revenue.",
  "ref": "vat",
  "defAr": "ض.ق.م مخرجات: الضريبة اللي حصلتها على مبيعاتك، وهي أمانة للمصلحة."
 },
 {
  "t": "VAT Payable",
  "ar": "ض.ق.م مستحقة",
  "def": "The net VAT owed after netting input against output.",
  "ex": "14,700 sitting in VAT Payable at month end.",
  "wrong": "Paying it without clearing both VAT accounts.",
  "ref": "vat",
  "defAr": "ض.ق.م مستحقة: صافي اللي عليك للمصلحة بعد خصم المدخلات."
 },
 {
  "t": "Closing Entry",
  "ar": "قيد الإقفال",
  "def": "The entry that closes revenue and expenses into retained earnings.",
  "ex": "190,000 revenue closed against 174,700 expenses and 15,300 profit.",
  "wrong": "Closing revenue but not expenses.",
  "ref": "closing",
  "defAr": "قيد الإقفال: بيقفل الإيرادات والمصروفات وينقل الفرق للأرباح المحتجزة."
 },
 {
  "t": "Trial Balance",
  "ar": "ميزان المراجعة",
  "def": "A list of every account balance proving total debits equal total credits.",
  "ex": "874,100 equals 874,100 for February.",
  "wrong": "Treating it as proof that no error exists.",
  "ref": "closing",
  "defAr": "ميزان المراجعة: أرصدة كل الحسابات في تاريخ، ومجموع المدين = مجموع الدائن."
 },
 {
  "t": "Income Statement",
  "ar": "قائمة الدخل",
  "def": "Revenue minus expenses for a period, ending in net profit.",
  "ex": "190,000 − 174,700 = 15,300.",
  "wrong": "Reading it as a balance rather than a period.",
  "ref": "closing",
  "defAr": "قائمة الدخل: الإيراد ناقص المصروفات لفترة، وتنتهي بصافي الربح أو الخسارة."
 },
 {
  "t": "Balance Sheet",
  "ar": "الميزانية العمومية",
  "def": "Assets, liabilities and equity at one date.",
  "ex": "648,900 = 233,600 + 415,300.",
  "wrong": "Expecting it to show profit instead of position.",
  "ref": "closing",
  "defAr": "الميزانية العمومية: الأصول والالتزامات وحقوق الملكية في يوم واحد."
 },
 {
  "t": "Retained Earnings",
  "ar": "أرباح محتجزة",
  "def": "Profits kept in the business instead of distributed.",
  "ex": "15,300 carried to retained earnings at closing.",
  "wrong": "Equating it with available cash.",
  "ref": "closing",
  "defAr": "أرباح محتجزة: أرباح السنين اللي ما اتوزعتش، وبتزيد حقوق الملكية."
 },
 {
  "t": "Cost of Goods Sold",
  "ar": "تكلفة البضاعة المباعة",
  "def": "The cost of the stock that was actually sold.",
  "ex": "72,000 cost against 120,000 sales.",
  "wrong": "Using the selling price as the cost.",
  "ref": "accounting",
  "defAr": "تكلفة البضاعة المباعة: تكلفة اللي اتباع فعلًا من المخزون، مش سعر البيع."
 },
 {
  "t": "Journal Entry",
  "ar": "قيد يومية",
  "def": "The first record of a transaction: date, debit, credit, amount.",
  "ex": "5 February: AR debit 136,800 / Sales 120,000 / VAT 16,800.",
  "wrong": "Recording on the payment date instead of the transaction date.",
  "ref": "accounting",
  "defAr": "قيد يومية: أول تسجيل للحركة: تاريخ، مدين، دائن، مبلغ، وشرح."
 },
 {
  "t": "Posting",
  "ar": "ترحيل",
  "def": "Moving journal lines into their ledger accounts.",
  "ex": "The 68,400 purchase was posted to three accounts.",
  "wrong": "Posting only one side of the entry.",
  "ref": "accounting",
  "defAr": "ترحيل: نقل أطراف القيد من اليومية لحساباتها في الأستاذ."
 }
];
