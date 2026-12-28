# Order Confirmation Scripts — Roman Urdu + English

Replace `{name}`, `{order_number}`, `{total}`, `{store}` with real values.
Send only to the number the customer gave at checkout, only about their own
order. One message = one question.

## 1. First confirmation (send within minutes of the order)

**Roman Urdu**
> Assalam-o-Alaikum {name}, aapka order #{order_number} mil gaya hai.
> Total: Rs {total} (Cash on Delivery). Confirm karne ke liye YES reply
> karein, phir hum dispatch kar dein ge. — {store}

**English**
> Hello {name}, your order #{order_number} has been received.
> Total: Rs {total} (Cash on Delivery). Please reply YES to confirm,
> and we will dispatch it. — {store}

## 2. Reminder (no reply after ~4 working hours)

**Roman Urdu**
> {name}, aapka order #{order_number} (Rs {total}, Cash on Delivery)
> confirmation ke intezaar mein hai. Dispatch ke liye bas YES reply kar dein.

**English**
> {name}, your order #{order_number} (Rs {total}, Cash on Delivery) is
> waiting for confirmation. Just reply YES and we will dispatch it.

## 3. Final message (next working day, still no reply)

**Roman Urdu**
> {name}, hum aapka order #{order_number} aaj hold kar rahe hain kyunki
> confirmation nahi mili. Agar aap ab bhi lena chahte hain to YES reply
> karein, warna order cancel samjha jaye ga. Koi charges nahi hain.

**English**
> {name}, we are holding order #{order_number} today as we have not received
> confirmation. Reply YES if you still want it; otherwise we will cancel it.
> There are no charges either way.

After this message: mark `NO_RESPONSE`, do not ship.

## 4. Customer confirms

**Roman Urdu**
> Shukriya {name}! Order #{order_number} confirm ho gaya hai. Parcel milne
> par courier ko Rs {total} cash dene hain. Tracking number jald bhej dein ge.

**English**
> Thank you {name}! Order #{order_number} is confirmed. Please keep
> Rs {total} cash ready for the courier. We will share the tracking number shortly.

Only promise a delivery timeframe here if the seller actually knows it.

## 5. Customer wants to cancel / says it was a mistake

**Roman Urdu**
> Koi baat nahi {name}, order #{order_number} cancel kar diya gaya hai.
> Aayenda kabhi zaroorat ho to hum hazir hain. — {store}

**English**
> No problem {name}, order #{order_number} has been cancelled.
> We are here whenever you need us. — {store}

Log the reason exactly as the customer said it. Do not argue — a forced
parcel becomes a paid return.

## 6. Address / phone needs fixing (HIGH risk flag)

**Roman Urdu**
> {name}, order #{order_number} dispatch karne se pehle aapka mukammal
> address chahiye (ghar number, street, area, sheher) taake courier ko
> pareshani na ho. Yahi reply kar dein, shukriya.

**English**
> {name}, before dispatching order #{order_number} we need your complete
> address (house number, street, area, city) so the courier can find you.
> Please reply here, thank you.

## Rules that make these work

- The total in the message must equal the total at the door, including any
  delivery charges. A surprise amount is a return you caused.
- Never add a discount, gift, or delivery date the seller has not approved.
- Silence is not confirmation. A read receipt is not confirmation.
- Keep it short. Long messages with five questions get no reply at all.
