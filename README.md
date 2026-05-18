# Hafsa Madrassa Registration Bot — System Guide

> **Version:** 1.0  
> **Last Updated:** May 2026  
> **Platform:** Telegram Bot (Node.js + PostgreSQL)

---

## Table of Contents

1. [System Overview](#1-system-overview)
2. [How the Bot Works — User Flow](#2-how-the-bot-works--user-flow)
3. [Database Structure](#3-database-structure)
4. [How to Add a New Program](#4-how-to-add-a-new-program)
5. [Program Field Reference](#5-program-field-reference)
6. [How to Add Capacity Groups](#6-how-to-add-capacity-groups)
7. [How to Add Bank Accounts](#7-how-to-add-bank-accounts)
8. [Fee Structure Explained](#8-fee-structure-explained)
9. [Admin Workflow](#9-admin-workflow)
10. [Common Admin Tasks (SQL Reference)](#10-common-admin-tasks-sql-reference)

---

## 1. System Overview

The Hafsa Madrassa Registration Bot is a Telegram-based registration system that allows parents to register their children (or themselves) for madrassa programs directly through Telegram — in English, Amharic, or Arabic.

**What the bot handles automatically:**

- Language selection and multilingual communication
- Parent and participant information collection
- Age and gender-based capacity management
- New vs. returning student detection and fee calculation
- Payment collection (receipt photo or reference number)
- Admin notifications with Accept / Reject buttons
- Parent confirmation when admin makes a decision

**What admins do manually:**

- Verify payment and approve or reject registrations via Telegram buttons
- Add and configure programs, capacity groups, and bank accounts directly in the database

---

## 2. How the Bot Works — User Flow

Below is the complete step-by-step conversation flow a parent experiences.

```
/start
  └── Language Selection
        [English] [አማርኛ] [العربية]
              │
              ▼
        Program List
        (shows each program with available spots by age/gender)
              │
              ▼
        Program Description + Fee
        [Continue to Register] [Back to Programs]
              │
              ▼
        ┌─────────────────────────────────┐
        │ Parent Information              │  ← skipped for adult programs
        │  • Father full name             │    (needs_parent_info = false)
        │  • Father phone (09/07XXXXXXXX) │
        │  • Mother full name             │
        │  • Mother phone                 │
        └─────────────────────────────────┘
              │
              ▼
        Participant Information (repeated for each participant)
          • Full name
          • New or Returning? (if program has returning discount)
          • Age
          • Gender [Male] [Female]
          • School grade (if needs_school_grade = true)
              │
              ├── Capacity check passes → [Add Another] or [Continue to Payment]
              │
              └── Capacity full / no group → error + offer options
              │
              ▼
        Fee Summary
        (itemised per participant — new vs returning)
              │
              ▼
        Bank Selection
        [CBE] [Telebirr] [Awash] [Dashen]
              │
              ▼
        Bank Details shown
        (account number, holder name, exact amount)
              │
              ▼
        Payment Confirmation
        [Upload Receipt Photo] [Enter Reference Number]
              │
              ▼
        ✅ Registration saved
        Parent receives confirmation with Registration ID
              │
              ▼
        Admin notified on Telegram
        [✅ Accept] [❌ Reject]
              │
              ▼
        Parent notified of admin decision (in their language)
```

---

## 3. Database Structure

The bot uses four main tables. All program behaviour is controlled from the database — no code changes are needed to add or modify programs.

### programs

Controls what programs are available and how the registration flow behaves.

### program_capacity_groups

Controls how many students can register, broken down by age range and gender.

### bank_accounts

Controls which payment options are shown to users.

### registrations

Stores every submitted registration with full participant, parent, and payment details.

---

## 4. How to Add a New Program

Adding a new program requires two steps:

1. Insert a row into the `programs` table
2. Insert one or more rows into the `program_capacity_groups` table

### Step 1 — Insert the program

```sql
INSERT INTO programs (
  name,
  name_am,
  name_ar,
  slug,
  type,
  description,
  description_am,
  description_ar,
  fee,
  fee_interval,
  needs_school_grade,
  needs_parent_info,
  has_returning_discount,
  registration_fee,
  returning_fee,
  accepting_registrations
)
VALUES (
  'Quran for Teens',
  'ቁርአን ለጎልማሶች',
  'القرآن للمراهقين',
  'quran-teens',
  'Quran',
  'A Quran program designed for teenagers aged 11–17, focusing on memorization and Tajweed.',
  'ከ11–17 ዓመት ለሆኑ ወጣቶች የቁርአን ፕሮግራም፣ ትምህርቱ በሙሉ ጥናቱ እና ትጅዊድ ላይ ያተኩራል።',
  'برنامج قرآني مصمم للمراهقين من سن 11 إلى 17، يركز على الحفظ والتجويد.',
  600,
  'monthly',
  TRUE,
  TRUE,
  TRUE,
  150,
  500,
  TRUE
);
```

### Step 2 — Insert capacity groups

```sql
INSERT INTO program_capacity_groups (
  program_slug,
  label,
  label_am,
  label_ar,
  min_age,
  max_age,
  gender,
  max_students
)
VALUES
  ('quran-teens', 'Ages 11–14 (Male)',   'ዕድሜ 11–14 (ወንድ)',  'أعمار 11–14 (ذكر)',  11, 14, 'Male',   15),
  ('quran-teens', 'Ages 11–14 (Female)', 'ዕድሜ 11–14 (ሴት)',   'أعمار 11–14 (أنثى)', 11, 14, 'Female', 15),
  ('quran-teens', 'Ages 15–17 (Male)',   'ዕድሜ 15–17 (ወንድ)',  'أعمار 15–17 (ذكر)',  15, 17, 'Male',   15),
  ('quran-teens', 'Ages 15–17 (Female)', 'ዕድሜ 15–17 (ሴት)',   'أعمار 15–17 (አንythى)', 15, 17, 'Female', 15);
```

The program will appear in the bot immediately the next time a user runs `/start`.

---

## 5. Program Field Reference

Every field in the `programs` table and what it controls.

### Identity Fields

| Field     | Type | Required | Description                                                                                                                    |
| --------- | ---- | -------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `name`    | text | ✅       | Program name in English. Shown to English users.                                                                               |
| `name_am` | text | ✅       | Program name in Amharic. Shown to Amharic users.                                                                               |
| `name_ar` | text | ✅       | Program name in Arabic. Shown to Arabic users.                                                                                 |
| `slug`    | text | ✅       | Unique identifier. Use lowercase with hyphens. No spaces. Example: `quran-teens`. Cannot be changed after registrations exist. |
| `type`    | text | optional | Internal category label. Not shown to users. Example: `Quran`, `Daycare`, `Language`.                                          |

### Description Fields

| Field            | Type | Required    | Description                                                                                                                             |
| ---------------- | ---- | ----------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `description`    | text | recommended | English program description shown to the user before they register. Explain what the program covers, who it is for, and what to expect. |
| `description_am` | text | recommended | Amharic description.                                                                                                                    |
| `description_ar` | text | recommended | Arabic description.                                                                                                                     |

### Fee Fields

| Field                    | Type    | Required | Description                                                                                                                                                  |
| ------------------------ | ------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `fee`                    | numeric | ✅       | The main program fee. For new students this is the recurring payment amount. Always in ETB.                                                                  |
| `fee_interval`           | text    | ✅       | How often the fee is charged. Use `monthly` for monthly payments or `one_time` for a single payment. This label appears in the fee summary shown to parents. |
| `registration_fee`       | numeric | ✅       | One-time registration fee charged only to new students on their first registration. Set to `0` if there is no registration fee.                              |
| `has_returning_discount` | boolean | ✅       | Set to `true` if returning students pay a different (usually lower) rate. Set to `false` if everyone pays the same fee.                                      |
| `returning_fee`          | numeric | ✅       | The fee charged to returning students instead of `fee`. Only used when `has_returning_discount = true`. Set equal to `fee` if there is no discount.          |

### Behaviour Fields

| Field                     | Type    | Default | Description                                                                                                                                                      |
| ------------------------- | ------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `needs_parent_info`       | boolean | `true`  | Set to `true` to collect father and mother name and phone number. Set to `false` to skip parent information entirely (used for adult programs).                  |
| `needs_school_grade`      | boolean | `true`  | Set to `true` to ask for school grade during participant registration. Set to `false` to skip (used for adult programs or programs where grade is not relevant). |
| `accepting_registrations` | boolean | `true`  | Set to `false` to immediately stop all new registrations for this program. The program will not appear in the bot. Use this to pause or close enrollment.        |

---

## 6. How to Add Capacity Groups

Every program needs at least one capacity group. The bot uses capacity groups to:

- Show available spots to users
- Block registration when a group is full
- Match a participant to the correct group based on their age and gender

### Capacity Group Field Reference

| Field                  | Type    | Required | Description                                                                                                                                                                                                 |
| ---------------------- | ------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `program_slug`         | text    | ✅       | Must exactly match the `slug` in the `programs` table.                                                                                                                                                      |
| `label`                | text    | ✅       | English label shown to users. Example: `Ages 5–7 (Male)`                                                                                                                                                    |
| `label_am`             | text    | ✅       | Amharic label.                                                                                                                                                                                              |
| `label_ar`             | text    | ✅       | Arabic label.                                                                                                                                                                                               |
| `min_age`              | integer | ✅       | Minimum age (inclusive) for this group.                                                                                                                                                                     |
| `max_age`              | integer | ✅       | Maximum age (inclusive) for this group.                                                                                                                                                                     |
| `gender`               | text    | ✅       | One of: `Male`, `Female`, or `Any`. Use `Any` for mixed groups or adult programs where gender is not separated.                                                                                             |
| `max_students`         | integer | ✅       | Maximum number of students allowed in this group.                                                                                                                                                           |
| `current_students`     | integer | auto     | Automatically incremented by the bot when a registration is saved. Do not set manually unless correcting a mistake.                                                                                         |
| `is_active`            | boolean | `true`   | Set to `false` to manually close this group without deleting it.                                                                                                                                            |
| `auto_close_when_full` | boolean | `true`   | When `true`, the bot automatically closes the group (sets `is_active = false`) when `current_students` reaches `max_students`. Set to `false` if you want to allow overbooking or manage capacity manually. |

### Example — Mixed age adult group

```sql
INSERT INTO program_capacity_groups (
  program_slug, label, label_am, label_ar,
  min_age, max_age, gender, max_students
)
VALUES (
  'adult-tajweed',
  'Adults (Any)',
  'አዋቂዎች (ሁሉም)',
  'بالغون (الجميع)',
  18, 99, 'Any', 25
);
```

### Age range tips

- For adult programs use `min_age = 18` and `max_age = 99`
- Age groups must not overlap within the same gender — the bot takes the first match
- Use `gender = 'Any'` to match both Male and Female participants in one group

---

## 7. How to Add Bank Accounts

```sql
INSERT INTO bank_accounts (
  bank_name,
  bank_name_am,
  bank_name_ar,
  account_number,
  holder_name,
  instructions,
  instructions_am,
  instructions_ar
)
VALUES (
  'Bank of Abyssinia',
  'የአቢሲኒያ ባንክ',
  'بنك أبيسينيا',
  '0123456789012',
  'Hafsa Madrassa',
  'Transfer the exact amount and upload your receipt.',
  'ትክክለኛውን መጠን ያስተላልፉ እና ደረሰኝዎን ያስገቡ።',
  'حوّل المبلغ المحدد وارفع إيصالك.'
);
```

To temporarily hide a bank without deleting it:

```sql
UPDATE bank_accounts SET is_active = FALSE WHERE bank_name = 'Bank of Abyssinia';
```

---

## 8. Fee Structure Explained

The bot supports two program types with flexible fee configurations.

### Type A — Monthly/Recurring Fee

Used for programs like Daycare and Arabic classes where parents pay every month.

| Scenario              | What parent pays                                     |
| --------------------- | ---------------------------------------------------- |
| New student           | `registration_fee` + `fee` (first month)             |
| Returning student     | `returning_fee` (monthly, no registration fee again) |
| No returning discount | `fee` (same for everyone)                            |

**Example — Daycare:**

```
registration_fee = 300 ETB  (one-time, new students only)
fee              = 800 ETB  (monthly, new students)
returning_fee    = 650 ETB  (monthly, returning students)
fee_interval     = monthly
```

A new student pays **1,100 ETB** on first registration (300 + 800).  
A returning student pays **650 ETB** each month.

### Type B — One-Time Fee

Used for programs like Quran Bootcamp where a single payment covers the whole program.

| Scenario          | What parent pays                                  |
| ----------------- | ------------------------------------------------- |
| New student       | `registration_fee` + `fee`                        |
| Returning student | `returning_fee` (discounted, no registration fee) |

**Example — Quran Bootcamp:**

```
registration_fee = 200 ETB  (one-time, new students only)
fee              = 500 ETB  (program fee, new students)
returning_fee    = 350 ETB  (program fee, returning students)
fee_interval     = one_time
```

A new student pays **700 ETB** total (200 + 500).  
A returning student pays **350 ETB**.

### Fee Summary shown to parents

The bot shows a detailed breakdown before bank selection:

```
📊 Yusuf Ahmed — 🆕 New Student
  • Registration fee: 200 ETB
  • Program fee: 500 ETB
  • Subtotal: 700 ETB

📊 Amina Ali — 🔄 Returning Student
  • Program fee: 350 ETB

💵 Total due: 1,050 ETB
```

---

## 9. Admin Workflow

### Receiving notifications

Every time a registration is submitted, all Telegram accounts listed in `ADMIN_CHAT_IDS` receive a notification containing:

- Registration ID
- Program name
- Participant names, ages, genders, and student type (New/Returning)
- Parent contact information (if collected)
- Total amount
- Bank used
- Payment method (receipt photo or reference number)
- Submission timestamp

If the parent uploaded a receipt photo, the photo is sent directly to the admin followed by the action buttons. If a reference number was used, the details are sent as a text message with action buttons.

### Accepting a registration

Tap **✅ Accept** on the notification message.

The bot will:

1. Update the registration status to `Approved / Confirmed` in the database
2. Edit the admin message to show who approved it and when
3. Send the parent a message in their language confirming acceptance

### Rejecting a registration

Tap **❌ Reject** on the notification message.

The bot will:

1. Update the registration status to `Rejected / Cancelled` in the database
2. Edit the admin message to show who rejected it and when
3. Send the parent a message in their language informing them of the rejection

### Checking registration status in the database

```sql
SELECT
  id,
  created_at,
  program_slug,
  total_amount,
  payment_method,
  payment_status,
  registration_status
FROM registrations
ORDER BY created_at DESC
LIMIT 20;
```

---

## 10. Common Admin Tasks (SQL Reference)

### Pause a program (stop new registrations)

```sql
UPDATE programs
SET accepting_registrations = FALSE
WHERE slug = 'quran-bootcamp';
```

### Reopen a program

```sql
UPDATE programs
SET accepting_registrations = TRUE
WHERE slug = 'quran-bootcamp';
```

### Manually close a full capacity group

```sql
UPDATE program_capacity_groups
SET is_active = FALSE
WHERE program_slug = 'quran-bootcamp' AND gender = 'Female' AND min_age = 5;
```

### Reopen a capacity group

```sql
UPDATE program_capacity_groups
SET is_active = TRUE
WHERE program_slug = 'quran-bootcamp' AND gender = 'Female' AND min_age = 5;
```

### Update a program fee

```sql
UPDATE programs
SET fee = 650, returning_fee = 550
WHERE slug = 'daycare';
```

### Increase capacity for a group

```sql
UPDATE program_capacity_groups
SET max_students = 20
WHERE program_slug = 'quran-bootcamp' AND label = 'Ages 5–7 (Male)';
```

### Correct a capacity count (if off due to a cancelled registration)

```sql
UPDATE program_capacity_groups
SET current_students = current_students - 1
WHERE program_slug = 'quran-bootcamp' AND label = 'Ages 5–7 (Male)';
```

### View all registrations for a program

```sql
SELECT
  r.id,
  r.created_at,
  r.participants,
  r.parent_info,
  r.total_amount,
  r.payment_method,
  r.payment_status,
  r.registration_status
FROM registrations r
WHERE r.program_slug = 'quran-bootcamp'
ORDER BY r.created_at DESC;
```

### View current enrollment per capacity group

```sql
SELECT
  program_slug,
  label,
  gender,
  current_students,
  max_students,
  max_students - current_students AS spots_remaining,
  is_active
FROM program_capacity_groups
ORDER BY program_slug, min_age, gender;
```

---

_This document covers the full administration and configuration of the Hafsa Madrassa Registration Bot. For technical issues or feature requests, contact the developer._
