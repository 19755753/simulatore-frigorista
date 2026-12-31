import { SONDA_BP_PIECE, SONDA_HP_PIECE } from '../data/components';
import { pieceIcon } from './Toolbox';

export interface SrScResult {
  correct: boolean;
  expected: number;
  userValue: number;
}

interface ExerciseSrScProps {
  hpBar: number;
  bpBar: number;
  tempCond: number;
  tempEvap: number;
  srMeasuredTemp: number;
  scMeasuredTemp: number;
  srProbePlaced: boolean;
  scProbePlaced: boolean;
  selectedPieceId: string | null;
  onSelectPiece: (pieceId: string) => void;
  srAnswer: string;
  scAnswer: string;
  onSrAnswerChange: (value: string) => void;
  onScAnswerChange: (value: string) => void;
  srResult: SrScResult | null;
  scResult: SrScResult | null;
  onCheckSr: () => void;
  onCheckSc: () => void;
  onRegenerate: () => void;
}

const TOLERANCE = 0.5;

function SrResultBanner({ result, tempCond, srMeasuredTemp }: { result: SrScResult | null; tempCond: number; srMeasuredTemp: number }) {
  if (!result) return null;
  return (
    <div className={`exercise-result${result.correct ? ' is-correct' : ' is-wrong'}`}>
      <p className="exercise-result-title">
        {result.correct ? 'Esatto!' : 'Non corretto.'} Hai risposto {result.userValue.toFixed(1)} °C
      </p>
      <p className="exercise-result-detail">
        Alla pressione HP letta corrisponde (dalla tabella) una temperatura di saturazione di{' '}
        <strong>{tempCond} °C</strong>. SR = T<sub>sat HP</sub> − T<sub>misurata</sub> = {tempCond} °C −{' '}
        {srMeasuredTemp.toFixed(1)} °C = <strong>{result.expected.toFixed(1)} °C</strong> (tolleranza ±{TOLERANCE}°C).
      </p>
    </div>
  );
}

function ScResultBanner({ result, tempEvap, scMeasuredTemp }: { result: SrScResult | null; tempEvap: number; scMeasuredTemp: number }) {
  if (!result) return null;
  return (
    <div className={`exercise-result${result.correct ? ' is-correct' : ' is-wrong'}`}>
      <p className="exercise-result-title">
        {result.correct ? 'Esatto!' : 'Non corretto.'} Hai risposto {result.userValue.toFixed(1)} °C
      </p>
      <p className="exercise-result-detail">
        Alla pressione BP letta corrisponde (dalla tabella) una temperatura di saturazione di{' '}
        <strong>{tempEvap} °C</strong>. SC = T<sub>bulbo</sub> − T<sub>sat BP</sub> = {scMeasuredTemp.toFixed(1)} °C −{' '}
        {tempEvap} °C = <strong>{result.expected.toFixed(1)} °C</strong> (tolleranza ±{TOLERANCE}°C).
      </p>
    </div>
  );
}

function ProbePrompt({
  kind, instructions, selected, onSelect,
}: { kind: 'sonda-hp' | 'sonda-bp'; instructions: string; selected: boolean; onSelect: () => void }) {
  const piece = kind === 'sonda-hp' ? SONDA_HP_PIECE : SONDA_BP_PIECE;
  return (
    <div className="probe-prompt">
      <div
        className={`toolbox-piece probe-drag-piece${selected ? ' is-selected' : ''}`}
        draggable
        onDragStart={(e) => {
          e.dataTransfer.setData('text/piece-id', piece.id);
          e.dataTransfer.effectAllowed = 'move';
        }}
        onClick={onSelect}
        title={piece.descrizioneBreve}
      >
        {pieceIcon(piece)}
        <span className="toolbox-piece-label">{piece.label}</span>
      </div>
      <p className="panel-hint probe-prompt-text">{instructions}</p>
    </div>
  );
}

export function ExerciseSrSc({
  hpBar, bpBar, tempCond, tempEvap, srMeasuredTemp, scMeasuredTemp,
  srProbePlaced, scProbePlaced, selectedPieceId, onSelectPiece,
  srAnswer, scAnswer, onSrAnswerChange, onScAnswerChange,
  srResult, scResult, onCheckSr, onCheckSc, onRegenerate,
}: ExerciseSrScProps) {
  return (
    <div className="exercise-panel">
      <div className="exercise-panel-header">
        <h2 className="panel-title" style={{ margin: 0 }}>Esercizio: calcola SR e SC</h2>
        <button type="button" className="exercise-regenerate-btn" onClick={onRegenerate}>
          Nuovi valori
        </button>
      </div>
      <p className="panel-hint">
        Trascina la sonda giusta sul punto giusto del circuito per leggere la temperatura, poi ricava la
        temperatura di saturazione dalla tabella pressione/temperatura e calcola SR/SC a mano.
        Valori generati casualmente per l'esercizio, non da un modello termico reale.
      </p>

      <div className="exercise-cards">
        <div className="exercise-card">
          <h3 className="exercise-card-title">Sottoraffreddamento (SR)</h3>
          <p className="exercise-reference-hint">Valore di riferimento tipico: <strong>4–7 °C</strong></p>
          <div className="exercise-readouts">
            <span className="exercise-chip exercise-chip-hp">HP: {hpBar.toFixed(1)} bar</span>
            <span className="exercise-chip">
              Uscita condensatore: {srProbePlaced ? `${srMeasuredTemp.toFixed(1)} °C` : '— °C'}
            </span>
          </div>
          {!srProbePlaced && (
            <ProbePrompt
              kind="sonda-hp"
              instructions="Trascina questa sonda sul tubo del liquido appena uscito dal condensatore, sul circuito qui sopra (oppure selezionala e tocca il punto giusto)."
              selected={selectedPieceId === 'sonda-hp'}
              onSelect={() => onSelectPiece('sonda-hp')}
            />
          )}
          <div className="exercise-input-row">
            <label>
              <span>SR calcolato (°C)</span>
              <input
                type="text"
                inputMode="decimal"
                value={srAnswer}
                onChange={(e) => onSrAnswerChange(e.target.value)}
                placeholder="es. 5.5"
                disabled={!srProbePlaced}
              />
            </label>
            <button type="button" className="exercise-check-btn" onClick={onCheckSr} disabled={!srProbePlaced}>Verifica</button>
          </div>
          <SrResultBanner result={srResult} tempCond={tempCond} srMeasuredTemp={srMeasuredTemp} />
        </div>

        <div className="exercise-card">
          <h3 className="exercise-card-title">Surriscaldamento (SC)</h3>
          <p className="exercise-reference-hint">Valore di riferimento tipico: <strong>5–8 °C</strong></p>
          <div className="exercise-readouts">
            <span className="exercise-chip exercise-chip-bp">BP: {bpBar.toFixed(1)} bar</span>
            <span className="exercise-chip">
              Temperatura al bulbo: {scProbePlaced ? `${scMeasuredTemp.toFixed(1)} °C` : '— °C'}
            </span>
          </div>
          {!scProbePlaced && (
            <ProbePrompt
              kind="sonda-bp"
              instructions="Trascina questa sonda sulla linea di aspirazione appena uscita dall'evaporatore, sul circuito qui sopra (oppure selezionala e tocca il punto giusto)."
              selected={selectedPieceId === 'sonda-bp'}
              onSelect={() => onSelectPiece('sonda-bp')}
            />
          )}
          <div className="exercise-input-row">
            <label>
              <span>SC calcolato (°C)</span>
              <input
                type="text"
                inputMode="decimal"
                value={scAnswer}
                onChange={(e) => onScAnswerChange(e.target.value)}
                placeholder="es. 6.0"
                disabled={!scProbePlaced}
              />
            </label>
            <button type="button" className="exercise-check-btn" onClick={onCheckSc} disabled={!scProbePlaced}>Verifica</button>
          </div>
          <ScResultBanner result={scResult} tempEvap={tempEvap} scMeasuredTemp={scMeasuredTemp} />
        </div>
      </div>

      <p className="panel-hint panel-hint-muted" style={{ marginTop: 12 }}>
        I range sopra sono indicativi per un impianto standard ben caricato (variano con condizioni
        ambientali, lunghezza tubazioni e tipo di valvola): SR basso + SC alto insieme è un classico
        segno di sottocarica; SR alto + SC basso insieme è un classico segno di sovraccarica.
      </p>
    </div>
  );
}
