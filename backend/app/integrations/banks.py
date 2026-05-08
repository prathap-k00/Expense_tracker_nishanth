class BankSyncService:
    SUPPORTED = {"setu", "perfios", "yodlee", "account_aggregator"}

    @staticmethod
    def fetch_transactions(provider: str, access_token: str):
        if provider not in BankSyncService.SUPPORTED:
            raise ValueError("Unsupported bank provider")
        # Placeholder transaction list for connector scaffolding.
        return [
            {"amount": 250.0, "category": "Food", "description": "Swiggy", "type": "debit"},
            {"amount": 50000.0, "category": "Salary", "description": "Salary Credit", "type": "credit"},
        ]
