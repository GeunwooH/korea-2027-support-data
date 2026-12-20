# Korea 2027 support programs, startup deadlines, youth policies, payroll rates and tax deadlines (free samples)

Free sample rows from five spreadsheets compiled from official Korean government portals, in Korean and English. Each row keeps the official notice link so you can check it at the source.

| Dataset | Source portal | Full version | Free sample here |
| --- | --- | --- | --- |
| 2027 government and local-government support programs | [bizinfo.go.kr](https://www.bizinfo.go.kr) (기업마당) | 139 notices, sorted by deadline | 12 rows, Korean + English |
| Startup-support deadline calendar | [k-startup.go.kr](https://www.k-startup.go.kr) + bizinfo.go.kr | 103 open notices, `.ics` with 3-day reminders | 15 rows + a 5-event `.ics` |
| Youth (청년) support policies | [youthcenter.go.kr](https://www.youthcenter.go.kr) (온통청년) | 720 policies (Korean), 255 (English) | 15 rows, Korean + English |
| 2027 minimum wage and social-insurance (4대보험) rates | moel.go.kr, mohw.go.kr, nps.or.kr, law.go.kr | 15 rate items with 2026 vs 2027, status and official link; 28 industrial-accident industry rates; payroll examples | 5 rows |
| 2027 tax & social-insurance deadline calendar (English) | [law.go.kr](https://www.law.go.kr) statutes + [kasa.go.kr](https://www.kasa.go.kr) 2027 almanac | 54 due dates moved past weekends and 2027 holidays, `.ics` + Excel | 12 rows + a 5-event `.ics` |

All sample rows were collected on 2026-12-20. Deadlines change: always confirm on the official notice page before applying.

## Files

```
samples/
  support-programs-ko-sample.csv        12 rows  기업마당 2027 지원사업 (한국어)
  support-programs-en-sample.csv        12 rows  same notices, English titles and summaries
  startup-deadlines-ko-sample.csv       15 rows  창업지원 마감일 (한국어)
  startup-deadlines-en-sample.csv       15 rows  same deadlines, English
  startup-deadlines-sample-5events.ics   5 events  import into Google / Apple / Outlook Calendar
  youth-policies-ko-sample.csv          15 rows  청년정책 (한국어)
  youth-policies-en-sample.csv          15 rows  same policies, English
  payroll-rates-sample.csv               5 rows  2027 최저임금·국민연금 요율 (Korean + English labels)
  tax-deadlines-en-sample.csv           12 rows  2027 tax & 4대보험 due dates, English
  tax-deadlines-sample-5events.ics       5 events  same deadlines as calendar events
```

CSV files are UTF-8 with a BOM, so Excel opens Korean text correctly.

### Try the calendar

- Google Calendar: Settings > Import & export > Import, choose `startup-deadlines-sample-5events.ics`.
- Apple Calendar: File > Import.
- Outlook: File > Open & Export > Import/Export > iCalendar.

Each event falls on the application deadline and carries a reminder 3 days before, with the official link in the event's URL field.

## Full versions

The full spreadsheets (Excel with a how-to sheet and filters, plus CSV) are sold on WURK:

- 2027 support programs, Korean, 139 notices: https://wurk.fun/store/d1f108f9-84f5-4d62-bb5b-22271c30714c
- 2027 support programs, English, 139 notices: https://wurk.fun/store/4af7215d-f408-44b7-bb22-eeeb76ca75ff
- Startup-support deadline calendar, Korean, 103 notices (.ics + Excel): https://wurk.fun/store/acb1865b-2333-4bcd-9422-bc46c6be0845
- Startup-support deadline calendar, English, 103 notices (.ics + Excel): https://wurk.fun/store/1ee2b314-f287-4018-845e-737cf2b73bec
- Youth policies, Korean, 720 policies: https://wurk.fun/store/45fafa24-61cf-44f3-9909-0c40120829ad
- Youth policies, English, 255 policies: https://wurk.fun/store/7542d842-b9be-43e0-aab2-95a9ada3bc7d
- 2027 minimum wage + 4대보험 payroll rates (15 items, status and official links): https://wurk.fun/store/cce48ba0-827b-4f7d-90d2-c81ebacf0192
- 2027 tax & social-insurance deadline calendar, English (54 due dates, .ics + Excel): https://wurk.fun/store/1f27972a-7706-4349-87e4-704b3f8e466b

## For AI agents

- Machine-readable catalog (row counts, columns, formats, data date, license, sample and buy URLs): [`catalog.json`](catalog.json), also served at https://geunwooh.github.io/korea-2027-support-data/catalog.json
- MCP server with `list_datasets`, `get_sample` and `how_to_buy` tools: [`mcp/`](mcp/)

AI agents can buy without a WURK account through x402: `POST https://api.wurk.fun/store/purchase` with `{"productId": "<id from the link>", "network": "base", "idempotencyKey": "<your key>"}`, then pay the returned USDC quote.

## How the data was built

- Notices and policies come from the public listings of the portals above. Titles, agencies, dates and links are copied as published; English titles and summaries are machine-translated, with the Korean original kept in its own column.
- Every link kept in the full versions was checked on 2026-12-20 and returned HTTP 200. Dead original-source links were replaced with the notice's bizinfo.go.kr page or left out.
- The payroll-rate table takes every value from a government page (MOEL, MOHW, NPS, law.go.kr) and marks whether it is fixed, decided by a committee with the decree pending, or only a draft. Values still in draft (employment-insurance 2.0%, 2027 industrial-accident rates) are checked daily and updated once final.
- The tax deadline calendar starts each row from the due date written in the statute (소득세법, 부가가치세법, 법인세법, 지방세법, 국민연금법, 국민건강보험법, 보험료징수법, 종합부동산세법) and moves it to the next working day when it falls on a Saturday, Sunday, public or substitute holiday or Labour Day (국세기본법 제5조, 지방세기본법 제24조). Holidays come from the 2027 almanac (월력요항) of the Korea AeroSpace Administration. Corporate rows assume a December 31 year-end.
- This is an independent compilation, not an official government publication.

## License

The sample files in this repository are free to use, share and adapt, including commercially, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Please credit "korea-2027-support-data" and keep the official source links. The underlying notices remain the work of the publishing agencies.
