# FuelTracks Phase 2 – Exact BSTPL ASCII Parser

Phase 2 now includes support for the BST Technotronics ASCII packet formats you shared.

## Supported BST packet headers

### Regular telemetry packet
- Header: `$10`
- Footer: `#`
- Example:$10,867322035109198,A,050518,142656,1720.5075,N,07833.4035,E,7,156,056,10,19,1,1,0,0,0,01.5820,117.52,14.61,L#


### Alert packet
- Header: `$11`
- Footer: `#`
- Example: $11,867322035109198,050518,140111,1720.5111,N,07833.3308,E,IGNITION ON#



## What the parser now does

### `$10` regular data packets
The parser now extracts:
- device IMEI / vehicle ID
- GPS validity
- UTC timestamp from DDMMYY + HHMMSS
- latitude and longitude converted from degrees/minutes to decimal degrees
- speed
- odometer
- heading / direction
- satellite count
- GSM signal
- battery status
- ignition
- digital inputs
- engine status
- analog input 1
- fuel level in litres
- main power voltage
- live/history flag

These packets are treated as **GPS telemetry** and additionally generate a **fuel ingest event** when fuel level is present.

### `$11` alert packets
The parser now extracts:
- device IMEI
- UTC timestamp
- latitude and longitude
- alert message
- normalized alert type

Supported alert normalizations include:
- `IGNITION ON` → `IGNITION_ON`
- `IGNITION OFF` → `IGNITION_OFF`
- `MAIN BATTERY CONNECTED` → `MAIN_BATTERY_CONNECTED`
- `MAIN BATTERY DISCONNECTED` → `MAIN_BATTERY_DISCONNECTED`
- `BATTERY LOW` → `BATTERY_LOW`
- `VTS BOX CLOSE` → `BOX_CLOSE`
- `VTS BOX OPEN` → `BOX_OPEN`

## TCP framing improvement
The TCP server now accepts both:
- newline-delimited packets
- BST packets that terminate with `#`

This is important because real devices may send `$10...#` or `$11...#` without a newline.

## Simulators
Use these protocol-accurate simulators:
- `node simulators/bstplSimulator.js`
- `node simulators/fuelSimulator.js`
- `node simulators/bstAlertSimulator.js`

## Remaining production upgrades
To make this fully production-grade, the next useful improvements would be:
- persist extra packet metadata (odometer, GSM, power voltage, digital inputs) in dedicated DB columns or JSONB
- support duplicate packet detection / idempotency
- support device acknowledgements exactly as required by hardware firmware
- add protocol tests for malformed packets and invalid coordinate cases