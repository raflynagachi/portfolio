import { ui } from "../content/ui.js";
import scriptUrl from "../dragon.js?url&no-inline";

/** The markup of the game; src/dragon.js brings it to life in the browser. */
export default function DragonGame() {
  return (
    <div className="dragon" data-words={JSON.stringify(ui.dragon.words)}>
      <div className="dragon__board">
        <canvas width="204" height="108" role="img" aria-label={ui.dragon.picture} />
      </div>
      <div className="dragon__foot">
        <p role="status">{ui.dragon.how}</p>
        <button className="button" type="button">
          {ui.dragon.play}
        </button>
      </div>
      <script type="module" src={scriptUrl} />
    </div>
  );
}
