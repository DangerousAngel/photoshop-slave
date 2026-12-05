import React, { useMemo } from 'react';
import { Button, Menu } from 'glisse';
import { QUICK_RECIPES, type QuickRecipeDef } from '../constants';
import { RecipeIcon } from '../icons';

interface QuickActionsBarProps {
  runningRecipe: string | null;
  onRunRecipe: (recipe: QuickRecipeDef) => void;
}

const PRIMARY_COUNT = 5;

export const QuickActionsBar: React.FC<QuickActionsBarProps> = React.memo(
  ({ runningRecipe, onRunRecipe }) => {
    const primaryRecipes = useMemo(() => QUICK_RECIPES.slice(0, PRIMARY_COUNT), []);
    const moreMenuItems = useMemo(
      () =>
        QUICK_RECIPES.slice(PRIMARY_COUNT).map((recipe) => ({
          label: recipe.label,
          icon: <RecipeIcon kind={recipe.icon} />,
          disabled: Boolean(runningRecipe),
          onSelect: () => onRunRecipe(recipe),
        })),
      [onRunRecipe, runningRecipe]
    );

    return (
      <div className="recipe-bar-floating" aria-label="إجراءات سريعة">
        {primaryRecipes.map((recipe) => (
          <Button
            key={recipe.id}
            size="sm"
            icon={<RecipeIcon kind={recipe.icon} />}
            loading={runningRecipe === recipe.id}
            disabled={Boolean(runningRecipe) && runningRecipe !== recipe.id}
            title={recipe.title}
            onClick={() => onRunRecipe(recipe)}
          >
            {recipe.label}
          </Button>
        ))}

        <Menu aria-label="المزيد من الإجراءات السريعة" items={moreMenuItems} align="start" />
      </div>
    );
  }
);
QuickActionsBar.displayName = 'QuickActionsBar';
