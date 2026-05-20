import { Badge } from "../../shared/components/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "../../shared/components/Card";
import { PageHeader } from "../../shared/components/PageHeader";
import { CONTRACT_ADDRESSES, polygonscanAddress } from "../blockchain/contracts";
import { shorten } from "../../shared/lib/format";

const layers = [
  ["Frontend", "React SPA, RainbowKit wallet, TanStack Query, X-API-Key menu"],
  ["Aggregator API", "FastAPI: listings, artifacts (model/dataset/weights), jobs, logs"],
  ["Provider agent", "Python-сервис: poll'ит /listings/{id}/jobs, обучает в Docker+CUDA, отдаёт weights"],
  [
    "Blockchain",
    "Polygon Amoy: GPURENT + Marketplace + ProviderReputation, escrow в bookGPU/confirmCompletion",
  ],
  ["AI", "Локальная эвристика подбора"],
];

const roadmap = [
  ["GPU discovery", "GET /listings + фильтры по price/VRAM", "Provider reputation, регионы, доступность"],
  [
    "Booking",
    "Реальный escrow в Marketplace (Polygon Amoy): approve + bookGPU",
    "Mainnet + on-chain stake/list + IPFS pinning",
  ],
  ["Job lifecycle", "POST /jobs + polling /jobs/{id} + /logs", "Webhook от провайдера + on-chain events"],
  ["Артефакты", "Multipart upload в /artifacts/{models,datasets}", "IPFS CIDs (Pinata / web3.storage)"],
  ["AI", "Эвристика TFLOPS×VRAM/price + CUDA-filter", "RL-агент: динамическое ценообразование + auto-bidding"],
];

const contracts: { name: string; address: string; description: string }[] = [
  {
    name: "GPURentalToken",
    address: CONTRACT_ADDRESSES.token,
    description: "ERC-20 + ERC20Burnable, символ GPURENT, supply 100M",
  },
  {
    name: "Marketplace",
    address: CONTRACT_ADDRESSES.marketplace,
    description: "Эскроу: bookGPU / confirmCompletion / disputeBooking / rateProvider",
  },
  {
    name: "ProviderReputation",
    address: CONTRACT_ADDRESSES.reputation,
    description: "Стейк провайдера, рейтинг, slash при диспуте",
  },
];

export function ArchitecturePage() {
  return (
    <div>
      <PageHeader
        eyebrow="MVP vs Roadmap"
        title="Архитектура проекта"
      />

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Слои системы</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-5">
              {layers.map(([title, text], index) => (
                <div key={title} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <Badge variant={index === 0 ? "info" : "neutral"}>{index + 1}</Badge>
                  <h2 className="mt-3 text-base font-semibold text-slate-950">{title}</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-3">
            <div>
              <CardTitle>Контракты на Polygon Amoy</CardTitle>
              <p className="mt-1 text-sm text-slate-500">
                Задеплоены и верифицированы, chainId 80002
              </p>
            </div>
            <Badge variant="success">live testnet</Badge>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3">
              {contracts.map((contract) => (
                <div
                  key={contract.address}
                  className="grid gap-3 rounded-md border border-slate-200 bg-slate-50 p-3 md:grid-cols-[180px_1fr_auto] md:items-center"
                >
                  <span className="font-semibold text-slate-950">{contract.name}</span>
                  <span className="text-sm text-slate-600">{contract.description}</span>
                  <a
                    className="break-words font-mono text-xs text-blue-700 hover:underline"
                    href={polygonscanAddress(contract.address)}
                    rel="noreferrer"
                    target="_blank"
                  >
                    {shorten(contract.address, 10, 6)} ↗
                  </a>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Demo flow</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-7">
              {[
                "Set API key",
                "Connect wallet",
                "Provider lists GPU",
                "Client picks GPU (AI)",
                "Upload artifacts",
                "approve + bookGPU",
                "Weights → confirm",
              ].map((step) => (
                <div
                  key={step}
                  className="rounded-md border border-slate-200 bg-white p-3 text-center text-sm font-medium text-slate-700"
                >
                  {step}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>MVP vs Roadmap</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-3 pr-4 font-medium">Capability</th>
                    <th className="py-3 pr-4 font-medium">MVP demo</th>
                    <th className="py-3 pr-4 font-medium">Roadmap</th>
                  </tr>
                </thead>
                <tbody>
                  {roadmap.map(([capability, mvp, future]) => (
                    <tr key={capability} className="border-b border-slate-100">
                      <td className="py-4 pr-4 font-semibold text-slate-950">{capability}</td>
                      <td className="py-4 pr-4 text-slate-600">{mvp}</td>
                      <td className="py-4 pr-4 text-slate-600">{future}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
