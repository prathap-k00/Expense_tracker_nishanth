class BrokerService:
    SUPPORTED = {"upstox", "angel_one", "zerodha_kite", "groww"}

    @staticmethod
    def fetch_portfolio(broker_name: str, access_token: str):
        if broker_name not in BrokerService.SUPPORTED:
            raise ValueError("Unsupported broker")
        # Placeholder response. Replace with broker SDK/API integration.
        return {
            "broker": broker_name,
            "holdings": [
                {"symbol": "INFY", "qty": 10, "avg_buy_price": 1300, "current_price": 1450},
                {"symbol": "HDFCBANK", "qty": 5, "avg_buy_price": 1550, "current_price": 1625},
            ],
        }
