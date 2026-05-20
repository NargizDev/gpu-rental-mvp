import { useCallback } from "react";
import { useAccount, useConfig, useReadContract } from "wagmi";
import {
  readContract,
  simulateContract,
  waitForTransactionReceipt,
  writeContract,
} from "wagmi/actions";
import { parseUnits } from "viem";
import { GPURENT_TOKEN_ABI } from "./abi/gpurentToken";
import { MARKETPLACE_ABI } from "./abi/marketplace";
import {
  AMOY_CHAIN_ID,
  CONTRACT_ADDRESSES,
  ONCHAIN_LISTING_ID,
} from "./contracts";

export type BookGpuInput = {
  pricePerHourUsd: number;
  hours: number;
};

export type BookGpuResult = {
  bookingId: bigint;
  bookTxHash: `0x${string}`;
  approveTxHash?: `0x${string}`;
};

export type ConfirmCompletionResult = {
  confirmTxHash: `0x${string}`;
};

export function useGpurentBalance(address: `0x${string}` | undefined) {
  return useReadContract({
    abi: GPURENT_TOKEN_ABI,
    address: CONTRACT_ADDRESSES.token,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    chainId: AMOY_CHAIN_ID,
    query: { enabled: !!address },
  });
}

export function useBookGpu() {
  const config = useConfig();
  const { address } = useAccount();

  const bookGpu = useCallback(
    async (input: BookGpuInput): Promise<BookGpuResult> => {
      if (!address) {
        throw new Error("Wallet не подключен");
      }

      const amount = parseUnits(
        (input.pricePerHourUsd * input.hours).toString(),
        18,
      );

      // 1. Check allowance, approve if needed.
      const currentAllowance = (await readContract(config, {
        abi: GPURENT_TOKEN_ABI,
        address: CONTRACT_ADDRESSES.token,
        functionName: "allowance",
        args: [address, CONTRACT_ADDRESSES.marketplace],
        chainId: AMOY_CHAIN_ID,
      })) as bigint;

      let approveTxHash: `0x${string}` | undefined;
      if (currentAllowance < amount) {
        approveTxHash = await writeContract(config, {
          abi: GPURENT_TOKEN_ABI,
          address: CONTRACT_ADDRESSES.token,
          functionName: "approve",
          args: [CONTRACT_ADDRESSES.marketplace, amount],
          chainId: AMOY_CHAIN_ID,
        });
        await waitForTransactionReceipt(config, {
          hash: approveTxHash,
          chainId: AMOY_CHAIN_ID,
        });
      }

      // 2. simulate -> capture bookingId from return value, then send.
      const simulation = await simulateContract(config, {
        abi: MARKETPLACE_ABI,
        address: CONTRACT_ADDRESSES.marketplace,
        functionName: "bookGPU",
        args: [ONCHAIN_LISTING_ID, BigInt(input.hours)],
        chainId: AMOY_CHAIN_ID,
        account: address,
      });
      const bookingId = simulation.result as bigint;

      const bookTxHash = await writeContract(config, simulation.request);
      await waitForTransactionReceipt(config, {
        hash: bookTxHash,
        chainId: AMOY_CHAIN_ID,
      });

      return { bookingId, bookTxHash, approveTxHash };
    },
    [address, config],
  );

  return { bookGpu };
}

export function useConfirmCompletion() {
  const config = useConfig();
  const { address } = useAccount();

  const confirm = useCallback(
    async (bookingId: bigint): Promise<ConfirmCompletionResult> => {
      if (!address) {
        throw new Error("Wallet не подключен");
      }
      const confirmTxHash = await writeContract(config, {
        abi: MARKETPLACE_ABI,
        address: CONTRACT_ADDRESSES.marketplace,
        functionName: "confirmCompletion",
        args: [bookingId],
        chainId: AMOY_CHAIN_ID,
        account: address,
      });
      await waitForTransactionReceipt(config, {
        hash: confirmTxHash,
        chainId: AMOY_CHAIN_ID,
      });
      return { confirmTxHash };
    },
    [address, config],
  );

  return { confirm };
}
