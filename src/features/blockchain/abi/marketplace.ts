// Minimal ABI for Marketplace — только функции, которые фронт реально вызывает.
// Контракт верифицирован на Polygonscan, полный ABI см. там / в репо Данила.

export const MARKETPLACE_ABI = [
  {
    type: "function",
    name: "bookGPU",
    stateMutability: "nonpayable",
    inputs: [
      { name: "listingId", type: "uint256" },
      { name: "durationHours", type: "uint256" },
    ],
    outputs: [{ name: "bookingId", type: "uint256" }],
  },
  {
    type: "function",
    name: "confirmCompletion",
    stateMutability: "nonpayable",
    inputs: [{ name: "bookingId", type: "uint256" }],
    outputs: [],
  },
  {
    type: "function",
    name: "feeBps",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
] as const;
