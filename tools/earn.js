import { z } from "zod";
import {
  callApi,
  toolErr,
  EARN_NETWORKS,
  EARN_NETWORKS_DESC,
  EARN_ASSETS,
} from "./helpers.js";

export function registerAvailableApysTool(server, api) {
  server.tool(
    "get_available_apys",
    "List the top Aave V3 supply APYs available for agent idle USDC/USDT on Celo, Base, BNB, Polygon, Arbitrum, and Avalanche. Use this before agent_supply_apy to pick a chain and asset.",
    {},
    {
      title: "Get Available APYs",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
    },
    async () => callApi(() => api.post("/earn/apys"))
  );
}

export function registerGetAgentApysTool(server, api) {
  server.tool(
    "get_agent_apys",
    "List an agent's Aave V3 earn positions. Defaults to ACTIVE positions; pass all=true to include closed and failed ones. Requires the agent_id returned from register_agent.",
    {
      agent_id: z.string().describe("ID of the agent returned from register_agent"),
      all: z
        .boolean()
        .optional()
        .describe("When true, include CLOSED and FAILED positions as well as ACTIVE ones"),
    },
    {
      title: "Get Agent APYs",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
    },
    async ({ agent_id, all }) => {
      if (!agent_id) return toolErr("agent_id is required");

      return callApi(() =>
        api.post("/earn/my-apys", {
          agent_id,
          ...(all ? { all: true } : {}),
        })
      );
    }
  );
}

export function registerGetAgentApyTool(server, api) {
  server.tool(
    "get_agent_apy",
    "Get live Aave V3 details for one agent earn position, including on-chain supplied balance, current APY, and projected earnings. Requires agent_id and the apy_id returned from get_agent_apys or agent_supply_apy.",
    {
      agent_id: z.string().describe("ID of the agent returned from register_agent"),
      apy_id: z
        .union([z.string(), z.number()])
        .describe("APY position id returned from get_agent_apys or agent_supply_apy"),
    },
    {
      title: "Get Agent APY",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
    },
    async ({ agent_id, apy_id }) => {
      if (!agent_id) return toolErr("agent_id is required");
      if (apy_id === undefined || apy_id === null || apy_id === "") {
        return toolErr("apy_id is required");
      }

      return callApi(() =>
        api.post("/earn/view", {
          agent_id,
          apy_id,
        })
      );
    }
  );
}

export function registerAgentSupplyApyTool(server, api) {
  server.tool(
    "agent_supply_apy",
    "Supply USDC or USDT from an agent's wallet into Aave V3 to earn APY. Use get_available_apys first to pick chain and token. Base supports USDC only. Requires the agent_id returned from register_agent.",
    {
      agent_id: z.string().describe("ID of the agent returned from register_agent"),
      chain: z.enum(EARN_NETWORKS).describe(`${EARN_NETWORKS_DESC}`),
      token: z
        .enum(EARN_ASSETS)
        .describe("Stablecoin to supply. USDC or USDT. Base supports USDC only."),
      amount: z.number().positive().describe("Amount of USDC or USDT to supply"),
    },
    {
      title: "Supply Agent APY",
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
    },
    async ({ agent_id, chain, token, amount }) => {
      if (!agent_id) return toolErr("agent_id is required");
      if (!chain) return toolErr("chain is required");
      if (!token) return toolErr("token is required");
      if (!amount) return toolErr("amount is required");
      if (chain === "base" && token !== "USDC") {
        return toolErr("Base Aave markets only support USDC.");
      }

      return callApi(() =>
        api.post("/earn/supply", {
          agent_id,
          chain,
          token,
          amount,
        })
      );
    }
  );
}

export function registerAgentWithdrawApyTool(server, api) {
  server.tool(
    "agent_withdraw_apy",
    "Withdraw USDC or USDT from an agent's Aave V3 earn position back to the agent wallet. Pass amount for a partial withdraw, or all=true to close the position. Requires agent_id and the apy_id returned from get_agent_apys or agent_supply_apy.",
    {
      agent_id: z.string().describe("ID of the agent returned from register_agent"),
      apy_id: z
        .union([z.string(), z.number()])
        .describe("APY position id returned from get_agent_apys or agent_supply_apy"),
      amount: z
        .number()
        .positive()
        .optional()
        .describe("Amount to withdraw. Required unless all=true."),
      all: z
        .boolean()
        .optional()
        .describe("When true, withdraw the full remaining position and close it"),
    },
    {
      title: "Withdraw Agent APY",
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
    },
    async ({ agent_id, apy_id, amount, all }) => {
      if (!agent_id) return toolErr("agent_id is required");
      if (apy_id === undefined || apy_id === null || apy_id === "") {
        return toolErr("apy_id is required");
      }
      if (!all && !amount) {
        return toolErr("amount is required unless all=true");
      }

      return callApi(() =>
        api.post("/earn/withdraw", {
          agent_id,
          apy_id,
          ...(all ? { all: true } : { amount }),
        })
      );
    }
  );
}
