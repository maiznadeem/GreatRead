// Notes plans, keyed by the id the API calls `selectedButton`.
// Mirrors TIERS in server/controllers/purchaseController.js; keep the two in step.
export const PLANS = {
    1: { id: 1, books: 10, minCategories: 1, maxCategories: 1, price: "£29", categoryLabel: "1 category" },
    2: { id: 2, books: 10, minCategories: 1, maxCategories: 3, price: "£49", categoryLabel: "1-3 categories" },
    3: { id: 3, books: 30, minCategories: 0, maxCategories: Infinity, price: "£59", categoryLabel: "any category" },
};

export const PLAN_LIST = Object.values(PLANS);

export function getPlan(id) {
    return PLANS[id] ?? null;
}

// Plans limited to some categories ask the buyer to pick them first.
export function needsCategoryChoice(plan) {
    return Boolean(plan) && Number.isFinite(plan.maxCategories);
}
