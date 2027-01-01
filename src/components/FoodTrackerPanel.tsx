import React, { useState } from 'react';
import { Plus, Search, Star, Trash2 } from 'lucide-react';
import {
  FollowUpAppData,
  FoodHealthTag,
  FoodItem,
  MealSlot,
} from '../types/planner';
import { formatIsoDate } from '../domain/dayOrderEngine';

interface FoodTrackerPanelProps {
  data: FollowUpAppData;
  onAddFoodCatalogItem: (
    name: string,
    calories: number,
    proteinGrams: number,
    servingLabel: string,
    healthTag: FoodHealthTag,
    isCommonlyEaten: boolean
  ) => void;
  onToggleFoodCommon: (foodId: string) => void;
  onDeleteFoodCatalogItem: (foodId: string) => void;
  onLogFoodItem: (food: FoodItem, mealSlot: MealSlot, servings: number) => void;
  onToggleSkipMeal: (mealSlot: MealSlot) => void;
  onDeleteFoodLog: (logId: string) => void;
}

const MEAL_SLOTS: { value: MealSlot; label: string }[] = [
  { value: 'BREAKFAST', label: 'Breakfast' },
  { value: 'LUNCH', label: 'Lunch' },
  { value: 'DINNER', label: 'Dinner' },
  { value: 'SNACK', label: 'Snack' },
];

export const FoodTrackerPanel: React.FC<FoodTrackerPanelProps> = ({
  data,
  onAddFoodCatalogItem,
  onToggleFoodCommon,
  onDeleteFoodCatalogItem,
  onLogFoodItem,
  onToggleSkipMeal,
  onDeleteFoodLog,
}) => {
  const todayIso = formatIsoDate(new Date());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSlot, setSelectedSlot] = useState<MealSlot>('LUNCH');
  const [showAddModal, setShowAddModal] = useState(false);

  const [newName, setNewName] = useState('');
  const [newCalories, setNewCalories] = useState('');
  const [newProtein, setNewProtein] = useState('0');
  const [newServing, setNewServing] = useState('1 serving');
  const [newHealthTag, setNewHealthTag] = useState<FoodHealthTag>('HEALTHY');
  const [newCommon, setNewCommon] = useState(true);

  const todayLogs = data.foodLogs.filter((l) => l.dateIso === todayIso);
  const eatenLogs = todayLogs.filter((l) => !l.isSkipped);
  const skippedLogs = todayLogs.filter((l) => l.isSkipped);

  const totalCalories = eatenLogs.reduce((s, l) => s + l.calories, 0);
  const totalProtein = eatenLogs.reduce((s, l) => s + l.proteinGrams, 0);
  const healthyCalories = eatenLogs
    .filter((l) => l.healthTag === 'HEALTHY')
    .reduce((s, l) => s + l.calories, 0);
  const healthyCount = eatenLogs.filter((l) => l.healthTag === 'HEALTHY').length;
  const unhealthyCalories = eatenLogs
    .filter((l) => l.healthTag === 'UNHEALTHY')
    .reduce((s, l) => s + l.calories, 0);
  const unhealthyCount = eatenLogs.filter((l) => l.healthTag === 'UNHEALTHY').length;
  const healthyPct = totalCalories === 0 ? 100 : Math.round((healthyCalories * 100) / totalCalories);

  const commonFoods = data.foodCatalog.filter((f) => f.isCommonlyEaten);
  const filteredCatalog = data.foodCatalog.filter((f) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      f.name.toLowerCase().includes(q) ||
      f.servingLabel.toLowerCase().includes(q) ||
      f.healthTag.toLowerCase().includes(q)
    );
  });

  return (
    <>
      {/* 1. Today's Nutrition Summary */}
      <div className="hero-widget-card" style={{ cursor: 'default' }}>
        <div className="section-header">
          <div>
            <h3 className="section-title">Today&apos;s Nutrition</h3>
            <p className="section-subtitle">
              {totalCalories} kcal • {totalProtein}g protein
            </p>
          </div>
          <span className="pill">
            {eatenLogs.length} eaten • {skippedLogs.length} skipped
          </span>
        </div>

        <div className="grid-4">
          <div className="metric-tile" style={{ cursor: 'default' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Total Calories</span>
            <span className="metric-value">{totalCalories}</span>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>kcal today</span>
          </div>
          <div className="metric-tile" style={{ cursor: 'default' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Healthy</span>
            <span className="metric-value">{healthyCalories}</span>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
              {healthyCount} item(s) • {healthyPct}%
            </span>
          </div>
          <div className="metric-tile" style={{ cursor: 'default' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Unhealthy</span>
            <span className="metric-value">{unhealthyCalories}</span>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
              {unhealthyCount} item(s)
            </span>
          </div>
          <div className="metric-tile" style={{ cursor: 'default' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Skipped Meals</span>
            <span className="metric-value">{skippedLogs.length}</span>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
              {skippedLogs.map((s) => s.mealSlot).join(', ') || 'None'}
            </span>
          </div>
        </div>

        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${healthyPct}%`, background: 'var(--accent)' }}
          />
        </div>

        <div className="chip-row">
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Skip today:</span>
          {(['BREAKFAST', 'LUNCH', 'DINNER'] as MealSlot[]).map((slot) => {
            const isSkipped = skippedLogs.some((l) => l.mealSlot === slot);
            return (
              <button
                key={slot}
                type="button"
                className={`chip ${isSkipped ? 'active' : ''}`}
                onClick={() => onToggleSkipMeal(slot)}
              >
                {isSkipped ? `${slot} Skipped ✓` : `Skip ${slot.toLowerCase()}`}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Commonly Eaten Category */}
      <div className="card">
        <div className="section-header">
          <div>
            <h3 className="section-title">Commonly Eaten</h3>
            <p className="section-subtitle">
              Select meal slot and tap any food to log immediately
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setShowAddModal(true)}
          >
            <Plus size={15} /> Add Food
          </button>
        </div>

        <div className="chip-row">
          {MEAL_SLOTS.map((slot) => (
            <button
              key={slot.value}
              type="button"
              className={`chip ${selectedSlot === slot.value ? 'active' : ''}`}
              onClick={() => setSelectedSlot(slot.value)}
            >
              {slot.label}
            </button>
          ))}
        </div>

        {commonFoods.length === 0 ? (
          <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            Star any food below to pin it in Commonly Eaten.
          </div>
        ) : (
          <div className="chip-row">
            {commonFoods.map((food) => (
              <button
                key={food.id}
                type="button"
                className="chip"
                style={{ padding: '8px 14px' }}
                onClick={() => onLogFoodItem(food, selectedSlot, 1)}
              >
                <Plus size={13} />
                <strong style={{ color: 'var(--text)' }}>{food.name}</strong>
                <span style={{ color: 'var(--text-muted)' }}>
                  ({food.calories} kcal • {food.healthTag === 'HEALTHY' ? 'Healthy' : 'Unhealthy'})
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 3. Search & Pre-defined Food Catalog */}
      <div className="card">
        <div className="section-header">
          <h3 className="section-title">Food Catalog ({data.foodCatalog.length})</h3>
          <div style={{ position: 'relative', flex: 1, maxWidth: 340 }}>
            <Search
              size={15}
              style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
              }}
            />
            <input
              className="input"
              style={{ paddingLeft: 34 }}
              placeholder="Search foods to add..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="grid-auto">
          {filteredCatalog.map((food) => (
            <div key={food.id} className="card card-variant" style={{ gap: 8 }}>
              <div className="section-header" style={{ alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 700 }}>{food.name}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {food.calories} kcal • {food.proteinGrams}g protein • {food.servingLabel}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-ghost"
                  title="Toggle Commonly Eaten"
                  onClick={() => onToggleFoodCommon(food.id)}
                >
                  <Star
                    size={15}
                    fill={food.isCommonlyEaten ? 'var(--accent)' : 'none'}
                  />
                </button>
              </div>
              <div className="section-header" style={{ alignItems: 'center' }}>
                <div className="chip-row">
                  <span className="pill">
                    {food.healthTag === 'HEALTHY' ? 'Healthy' : 'Unhealthy'}
                  </span>
                  {food.isCommonlyEaten && <span className="pill">Common</span>}
                </div>
                <div className="chip-row">
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                    onClick={() => onLogFoodItem(food, selectedSlot, 1)}
                  >
                    + {selectedSlot.toLowerCase()}
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => onDeleteFoodCatalogItem(food.id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Today's Food Log */}
      <div className="card">
        <div className="section-header">
          <h3 className="section-title">Today&apos;s Food Log</h3>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{todayIso}</span>
        </div>
        {todayLogs.length === 0 ? (
          <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            Nothing logged yet today. Tap a Commonly Eaten item or search above.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {todayLogs.map((entry) => (
              <div
                key={entry.id}
                className="card card-variant"
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600 }}>{entry.foodName}</div>
                  <div className="chip-row" style={{ marginTop: 4 }}>
                    <span className="pill">{entry.mealSlot}</span>
                    <span className="pill">
                      {entry.isSkipped
                        ? 'Skipped'
                        : `${entry.calories} kcal • ${entry.healthTag === 'HEALTHY' ? 'Healthy' : 'Unhealthy'}`}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => onDeleteFoodLog(entry.id)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {showAddModal && (
        <div className="modal-backdrop" onClick={() => setShowAddModal(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <h3 className="section-title">Pre-define Food Item</h3>
            <input
              className="input"
              placeholder="Food name (e.g. Curd Rice)"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
            <div className="grid-2">
              <input
                type="number"
                className="input"
                placeholder="Calories (kcal)"
                value={newCalories}
                onChange={(e) => setNewCalories(e.target.value)}
              />
              <input
                type="number"
                className="input"
                placeholder="Protein (g)"
                value={newProtein}
                onChange={(e) => setNewProtein(e.target.value)}
              />
            </div>
            <input
              className="input"
              placeholder="Serving label (e.g. 1 bowl)"
              value={newServing}
              onChange={(e) => setNewServing(e.target.value)}
            />
            <div className="chip-row">
              {(['HEALTHY', 'UNHEALTHY'] as FoodHealthTag[]).map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className={`chip ${newHealthTag === tag ? 'active' : ''}`}
                  onClick={() => setNewHealthTag(tag)}
                >
                  {tag === 'HEALTHY' ? 'Healthy' : 'Unhealthy'}
                </button>
              ))}
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.86rem' }}>
              <input
                type="checkbox"
                checked={newCommon}
                onChange={(e) => setNewCommon(e.target.checked)}
              />
              Pin to Commonly Eaten
            </label>
            <div className="chip-row" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn" onClick={() => setShowAddModal(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!newName.trim() || newCalories === '' || Number(newCalories) < 0}
                onClick={() => {
                  onAddFoodCatalogItem(
                    newName,
                    Math.max(0, Number(newCalories) || 0),
                    Math.max(0, Number(newProtein) || 0),
                    newServing,
                    newHealthTag,
                    newCommon
                  );
                  setNewName('');
                  setNewCalories('');
                  setNewProtein('0');
                  setNewServing('1 serving');
                  setShowAddModal(false);
                }}
              >
                Save Food
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
