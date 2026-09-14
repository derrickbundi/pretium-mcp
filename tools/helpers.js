export const BLOCKCHAIN_NETWORKS = [
  "celo",
  "base",
  "bnb",
  "polygon",
  "arbitrum",
  "avalanche",
  "solana",
  "stellar",
];

export const BLOCKCHAIN_NETWORKS_DESC =
  "Blockchain network e.g. celo, base, bnb, polygon, arbitrum, avalanche, solana, stellar";

export const EARN_NETWORKS = [
  "celo",
  "base",
  "bnb",
  "polygon",
  "arbitrum",
  "avalanche",
];

export const EARN_NETWORKS_DESC =
  "Aave V3 network e.g. celo, base, bnb, polygon, arbitrum, avalanche";

export const EARN_ASSETS = ["USDC", "USDT"];

export const toolOk = (data) => ({
  content: [{ type: "text", text: JSON.stringify(data) }],
});

export const toolErr = (error) => toolOk({ error });

export const callApi = async (fn) => {
  try {
    const { data } = await fn();
    return toolOk(data);
  } catch (err) {
    const message =
      err.response?.data?.message ??
      err.response?.data?.error ??
      err.message ??
      "Request failed with error status code " + err.response?.status;

    return toolErr(message);
  }
};
