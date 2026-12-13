"""Models: the structure of an invoice and its nested address."""

from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

INVOICE_ID_PATTERN = r"^INV-\d+$"


class Address(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    street: str = Field(min_length=1, examples=["456 Oak Ave"])
    city: str = Field(min_length=1, examples=["Los Angeles"])
    state: str = Field(pattern=r"^[A-Z]{2}$", examples=["CA"])        # 2 capital letters
    zip: str = Field(pattern=r"^\d{5}$", examples=["90210"])          # 5 digits, kept as text


class Invoice(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    invoice_id: str = Field(pattern=INVOICE_ID_PATTERN, examples=["INV-106"])
    vendor_name: str = Field(min_length=1, examples=["XYZ Corp"])
    amount: Decimal = Field(gt=0, decimal_places=2, examples=["142500"])  # saved as text, like "142500"
    status: Literal["PENDING", "PAID", "OVERDUE"]
    address: Address                                                   # nested model
