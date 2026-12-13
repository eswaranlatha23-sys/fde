"""Models: the shape of an invoice."""

from typing import Optional

from pydantic import BaseModel, Field


class InvoiceUpdate(BaseModel):
    """Body for PUT: every field except the id, which comes from the URL."""

    vendor: Optional[str] = Field(default=None, examples=["Acme Supplies"])
    amount: float = Field(gt=0, examples=[5000])
    status: str = Field(default="PENDING", examples=["PENDING"])


class Invoice(InvoiceUpdate):
    """Body for POST: the full invoice, including its id."""

    id: int = Field(gt=0, examples=[11])
