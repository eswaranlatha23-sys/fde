"""Models: the shape of an invoice. Each type and limit matches a column of day4.invoices.

    invoice_id VARCHAR(20) PRIMARY KEY   ->  str, "INV-<number>", max 20
    vendor     VARCHAR(100) NOT NULL     ->  str, required, 1 to 100
    amount     NUMERIC(12, 2) NOT NULL   ->  Decimal, > 0, max 12 digits, 2 decimals
    status     VARCHAR(30) NOT NULL      ->  str, max 30, default PENDING
    approval   VARCHAR(30) NOT NULL      ->  str, worked out by the service (not sent by the client)
"""

from decimal import Decimal
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, PlainSerializer

# Decimal inside Python and the database (exact money), a plain number in the JSON reply.
Money = Annotated[
    Decimal,
    Field(gt=0, max_digits=12, decimal_places=2, examples=[30000.00]),
    PlainSerializer(float, return_type=float, when_used="json"),
]


class InvoiceUpdate(BaseModel):
    """Body for PUT: every field except the id, which comes from the URL."""

    model_config = ConfigDict(str_strip_whitespace=True)

    vendor: str = Field(min_length=1, max_length=100, examples=["Test Co"])
    amount: Money
    status: str = Field(default="PENDING", min_length=1, max_length=30, examples=["PENDING"])


class Invoice(InvoiceUpdate):
    """Body for POST: the full invoice, including its id."""

    invoice_id: str = Field(pattern=r"^INV-\d+$", max_length=20, examples=["INV-201"])


class InvoiceOut(BaseModel):
    """What the API sends back: the stored row, in the table's column order."""

    invoice_id: str
    vendor: str
    amount: Money
    status: str
    approval: str
