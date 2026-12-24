import { useState } from "react";

const ROWS = ["A", "B", "C", "D"];
const SEATS = ROWS.flatMap((row) => [1, 2, 3, 4, 5].map((number) => row + number));
const BOOKINGS = [1, 2];

// The first render shows a finished race, so the figure reads without JavaScript too.
const START_TAKEN = ["A2", "A3", "B4", "C1", "D5"];
const START_PICK = "C3";
const START_RACE = { seat: "B4", winner: 1, count: 0 };

const firstFree = (taken) => SEATS.find((seat) => !taken.includes(seat));

/** A small model of a Redis lock: two bookings ask for one seat, and one of them gets it. */
export default function SeatLock() {
  const [taken, setTaken] = useState(START_TAKEN);
  const [picked, setPicked] = useState(START_PICK);
  const [race, setRace] = useState(START_RACE);

  const book = (event) => {
    event.preventDefault();
    if (!picked) {
      setTaken(START_TAKEN);
      setPicked(START_PICK);
      setRace(START_RACE);
      return;
    }
    const nowTaken = [...taken, picked];
    setTaken(nowTaken);
    setRace({ seat: picked, winner: Math.random() < 0.5 ? 1 : 2, count: race.count + 1 });
    setPicked(firstFree(nowTaken));
  };

  return (
    <form className="seats" onSubmit={book}>
      <fieldset className="seats__plan">
        <legend>Pick a free seat</legend>
        {SEATS.map((seat) => (
          <label key={seat} className="seat">
            <input
              type="radio"
              name="seat"
              value={seat}
              checked={picked === seat}
              disabled={taken.includes(seat)}
              onChange={() => setPicked(seat)}
            />
            <span>{seat}</span>
          </label>
        ))}
      </fieldset>

      <button className="button" type="submit">
        {picked ? `Book ${picked} twice at once` : "Free the seats"}
      </button>

      <div className="race" role="status">
        {BOOKINGS.map((booking) => {
          const won = booking === race.winner;
          return (
            <div
              // A new key per race restarts the CSS animation.
              key={`${race.count}-${booking}`}
              className="race__row"
              data-won={won}
              data-live={race.count > 0}
            >
              <span>Booking {booking}</span>
              <code>
                SET seat:{race.seat} {booking} NX
              </code>
              <span className="race__track" aria-hidden="true" />
              <span className="race__result">
                <code>{won ? "OK" : "(nil)"}</code> {won ? "Seat locked" : "Already taken"}
              </span>
            </div>
          );
        })}
      </div>
    </form>
  );
}
