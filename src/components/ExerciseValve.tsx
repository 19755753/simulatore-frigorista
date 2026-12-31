import { useState } from 'react';
import type { DropCheck } from '../logic/validation';
import { Gauge } from './Gauge';
import { BombolaCaricaSvg, ServiceValveSvg } from './pieces';
import {
  BOMBOLA_CARICA_PART,
  MANOMETRO_BP_PART,
  MANOMETRO_HP_PART,
  VALVE_POSITION_LABEL,
  type ValvePart,
  type ValvePartKind,
  type ValvePosition,
  type ValveScenario,
} from '../data/serviceValveScenarios';

interface ExerciseValveProps {
  scenario: ValveScenario;
  position: ValvePosition | null;
  onSelectPosition: (position: ValvePosition) => void;
  checkedPosition: ValvePosition | null;
  onCheck: () => void;
  onRegenerate: () => void;
  hpBar: number | null;
  bpBar: number | null;
  simulationRunning: boolean;
  hpGaugeAttached: boolean;
  bpGaugeAttached: boolean;
  cylinderAttached: boolean;
  onAttachPart: (partKind: ValvePartKind, targetValve: 'hp' | 'bp') => DropCheck;
}

const POSITIONS: ValvePosition[] = ['avanti', 'intermedia', 'indietro'];
const PART_DATA_KEY = 'text/valve-part-id';

function ValvePartPiece({ part, selected, onSelect }: { part: ValvePart; selected: boolean; onSelect: () => void }) {
  return (
    <div
      className={`toolbox-piece valve-part-piece${selected ? ' is-selected' : ''}`}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData(PART_DATA_KEY, part.id);
        e.dataTransfer.effectAllowed = 'move';
      }}
      onClick={onSelect}
      title={part.descrizioneBreve}
    >
      {part.kind === 'manometro-hp' && <Gauge kind="HP" valueBar={null} maxBar={60} active={false} />}
      {part.kind === 'manometro-bp' && <Gauge kind="BP" valueBar={null} maxBar={40} active={false} />}
      {part.kind === 'bombola-carica' && <BombolaCaricaSvg />}
      <span className="toolbox-piece-label">{part.label}</span>
    </div>
  );
}

interface ValveSlotProps {
  label: string;
  targetValve: 'hp' | 'bp';
  selectedPart: ValvePart | null;
  onDropPart: (partKind: ValvePartKind, targetValve: 'hp' | 'bp') => void;
  onSelectConsumed: () => void;
  children?: React.ReactNode;
}

function ValveSlot({ label, targetValve, selectedPart, onDropPart, onSelectConsumed, children }: ValveSlotProps) {
  return (
    <div
      className="valve-slot"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        const partKind = e.dataTransfer.getData(PART_DATA_KEY) as ValvePartKind;
        if (partKind) onDropPart(partKind, targetValve);
      }}
      onClick={() => {
        if (selectedPart) {
          onDropPart(selectedPart.kind, targetValve);
          onSelectConsumed();
        }
      }}
    >
      <span className="valve-slot-label">{label}</span>
      <div className="valve-slot-body">{children ?? <span className="valve-slot-placeholder">vuoto</span>}</div>
    </div>
  );
}

export function ExerciseValve({
  scenario, position, onSelectPosition, checkedPosition, onCheck, onRegenerate,
  hpBar, bpBar, simulationRunning, hpGaugeAttached, bpGaugeAttached, cylinderAttached, onAttachPart,
}: ExerciseValveProps) {
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);
  const [rejectMsg, setRejectMsg] = useState<string | null>(null);

  const isCorrect = checkedPosition !== null && checkedPosition === scenario.posizioneCorretta;
  const resultText = checkedPosition !== null ? scenario.spiegazioni[checkedPosition] : null;
  const needsCylinder = scenario.requiresCylinder === true;
  const readyToVerify = hpGaugeAttached && bpGaugeAttached && (!needsCylinder || cylinderAttached);
  const selectedPart =
    selectedPartId === MANOMETRO_HP_PART.id ? MANOMETRO_HP_PART
    : selectedPartId === MANOMETRO_BP_PART.id ? MANOMETRO_BP_PART
    : selectedPartId === BOMBOLA_CARICA_PART.id ? BOMBOLA_CARICA_PART
    : null;

  function handleDropPart(partKind: ValvePartKind, targetValve: 'hp' | 'bp') {
    const result = onAttachPart(partKind, targetValve);
    if (!result.ok) {
      setRejectMsg(result.message ?? 'Collegamento non valido.');
      window.setTimeout(() => setRejectMsg(null), 5200);
    } else {
      setRejectMsg(null);
    }
  }

  return (
    <div className="exercise-panel">
      <div className="exercise-panel-header">
        <h2 className="panel-title" style={{ margin: 0 }}>Esercizio: valvole di servizio</h2>
        <button type="button" className="exercise-regenerate-btn" onClick={onRegenerate}>
          Nuovo scenario
        </button>
      </div>
      <p className="panel-hint">
        Le due valvole di servizio (tappo rosso su HP, tappo blu su BP) sono sul fianco dell’unità esterna,
        proprio come su un climatizzatore reale. Prima collega i due manometri alla presa giusta (trascinali,
        oppure selezionali e tocca la valvola), poi leggi lo scenario, scegli la posizione corretta e verifica.
      </p>

      <div className="exercise-card">
        <h3 className="exercise-card-title">Scenario</h3>
        <p className="valve-scenario-text">{scenario.situazione}</p>

        {!hpGaugeAttached || !bpGaugeAttached || (needsCylinder && !cylinderAttached) ? (
          <div className="valve-parts-tray">
            {!hpGaugeAttached && (
              <ValvePartPiece
                part={MANOMETRO_HP_PART}
                selected={selectedPartId === MANOMETRO_HP_PART.id}
                onSelect={() => setSelectedPartId((cur) => (cur === MANOMETRO_HP_PART.id ? null : MANOMETRO_HP_PART.id))}
              />
            )}
            {!bpGaugeAttached && (
              <ValvePartPiece
                part={MANOMETRO_BP_PART}
                selected={selectedPartId === MANOMETRO_BP_PART.id}
                onSelect={() => setSelectedPartId((cur) => (cur === MANOMETRO_BP_PART.id ? null : MANOMETRO_BP_PART.id))}
              />
            )}
            {needsCylinder && !cylinderAttached && (
              <ValvePartPiece
                part={BOMBOLA_CARICA_PART}
                selected={selectedPartId === BOMBOLA_CARICA_PART.id}
                onSelect={() => setSelectedPartId((cur) => (cur === BOMBOLA_CARICA_PART.id ? null : BOMBOLA_CARICA_PART.id))}
              />
            )}
          </div>
        ) : null}

        <div className="valve-unit-row">
          <div className="valve-graphic-wrap">
            <ServiceValveSvg position={position ?? 'indietro'} />
          </div>
          <div className="valve-attach-col">
            <ValveSlot
              label="Presa HP"
              targetValve="hp"
              selectedPart={selectedPart}
              onDropPart={handleDropPart}
              onSelectConsumed={() => setSelectedPartId(null)}
            >
              {hpGaugeAttached && <Gauge kind="HP" valueBar={hpBar} maxBar={60} active={hpBar !== null} running={simulationRunning} />}
            </ValveSlot>
            <ValveSlot
              label="Presa BP"
              targetValve="bp"
              selectedPart={selectedPart}
              onDropPart={handleDropPart}
              onSelectConsumed={() => setSelectedPartId(null)}
            >
              {bpGaugeAttached && <Gauge kind="BP" valueBar={bpBar} maxBar={40} active={bpBar !== null} running={simulationRunning} />}
              {needsCylinder && cylinderAttached && <div className="valve-slot-extra"><BombolaCaricaSvg /></div>}
            </ValveSlot>
          </div>
        </div>
        {rejectMsg && <p className="valve-reject-msg">{rejectMsg}</p>}

        {!readyToVerify && (
          <p className="panel-hint panel-hint-muted">
            {needsCylinder
              ? 'Collega entrambi i manometri e la bombola di carica prima di scegliere la posizione.'
              : 'Collega entrambi i manometri alle valvole prima di scegliere la posizione.'}
          </p>
        )}

        <div className="valve-position-row">
          {POSITIONS.map((p) => (
            <button
              key={p}
              type="button"
              className={`valve-position-btn${position === p ? ' is-selected' : ''}`}
              onClick={() => onSelectPosition(p)}
              disabled={!readyToVerify}
            >
              {VALVE_POSITION_LABEL[p]}
            </button>
          ))}
        </div>

        <div className="exercise-input-row" style={{ marginTop: 12 }}>
          <button type="button" className="exercise-check-btn" onClick={onCheck} disabled={position === null || !readyToVerify}>
            Verifica
          </button>
        </div>

        {resultText && (
          <div className={`exercise-result${isCorrect ? ' is-correct' : ' is-wrong'}`}>
            <p className="exercise-result-title">{isCorrect ? 'Esatto!' : 'Non corretto.'}</p>
            <p className="exercise-result-detail">{resultText}</p>
          </div>
        )}
      </div>
    </div>
  );
}
