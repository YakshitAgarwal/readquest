import axios from "axios";
import { x402Client, wrapAxiosWithPayment } from "@x402/axios";
import { ExactEvmScheme } from "@x402/evm/exact/client";

import { createWalletClient, custom } from "viem";
import { baseSepolia } from "viem/chains";

const PayButton = ({ blogId, user, onUnlock }) => {
  const handlePayment = async () => {
    if (!user) {
      alert("Please login first");
      return;
    }

    if (!window.ethereum) {
      alert("Please install MetaMask");
      return;
    }

    try {
      // Create a connection to MetaMask
      const walletClient = createWalletClient({
        chain: baseSepolia,
        transport: custom(window.ethereum),
      });

      // Opens MetaMask if the wallet is not connected
      const [address] = await walletClient.requestAddresses();

      if (!address) {
        throw new Error("No wallet address found");
      }

      // Create the ClientEvmSigner required by x402
      const signer = {
        address,

        signTypedData: async ({ domain, types, primaryType, message }) => {
          return await walletClient.signTypedData({
            account: address,
            domain,
            types,
            primaryType,
            message,
          });
        },
      };

      // Create x402 client
      const client = new x402Client();

      // Register Exact EVM payment scheme
      client.register("eip155:*", new ExactEvmScheme(signer));

      // Create axios client with payment support
      const api = wrapAxiosWithPayment(
        axios.create({
          baseURL: "/",

          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }),
        client,
      );

      console.log("Sending unlock request...");

      // x402 flow:
      // 1. Request goes to backend
      // 2. Backend returns 402
      // 3. x402 calls signer.signTypedData()
      // 4. MetaMask opens for signing
      // 5. Request is retried with payment
      const response = await api.post(`/api/blogs/${blogId}/unlock`, {});

      console.log("Response:", response.data);

      onUnlock();

      alert("Blog unlocked successfully!");
    } catch (error) {
      console.error(
        "Unlock error:",
        error.response?.data || error.message || error,
      );
    }
  };

  return (
    <button
      type="button"
      onClick={handlePayment}
      className="flex w-full cursor-pointer items-center justify-between gap-6 rounded-lg bg-pine px-5 py-4 text-left text-on-pine hover:bg-pine-hover"
    >
      <span>
        <span className="block text-[21px] font-medium leading-tight">
          Pay with your wallet
        </span>
        <span className="mt-1 block font-sans text-[14px] text-on-pine/75">
          Sign once in MetaMask. No account balance needed.
        </span>
      </span>
      <span className="text-[26px] font-medium tabular-nums">$0.005</span>
    </button>
  );
};

export default PayButton;
