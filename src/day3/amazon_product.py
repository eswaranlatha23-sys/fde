"""Classroom Activity 2: Pydantic model for an Amazon product listing, tested with good and bad data."""

from pydantic import BaseModel, Field, ValidationError


class AmazonProduct(BaseModel):
    product_id: int = Field(gt=0)                  # must be 1 or more
    amount: int = Field(gt=0)                      # price must be 1 or more
    quantity: int = Field(ge=0)                    # 0 is allowed (out of stock), negative is not
    review_count: int | None = Field(default=None, ge=1, le=5)  # optional, 1 to 5
    description: str = Field(min_length=1)         # cannot be empty


GOOD = {"product_id": 101, "amount": 1499, "quantity": 25, "review_count": 4, "description": "Wireless mouse"}

# (test name, data, should it be valid?)
TEST_CASES = [
    # Good data
    ("all fields valid", GOOD, True),
    ("review_count left out (optional)", {k: v for k, v in GOOD.items() if k != "review_count"}, True),
    ("review_count set to None (optional)", {**GOOD, "review_count": None}, True),
    ("review_count lowest (1)", {**GOOD, "review_count": 1}, True),
    ("review_count highest (5)", {**GOOD, "review_count": 5}, True),
    ("quantity zero (out of stock)", {**GOOD, "quantity": 0}, True),
    # Negative values
    ("product_id negative", {**GOOD, "product_id": -1}, False),
    ("amount negative", {**GOOD, "amount": -100}, False),
    ("quantity negative", {**GOOD, "quantity": -5}, False),
    ("review_count negative", {**GOOD, "review_count": -3}, False),
    # Zero values
    ("product_id zero", {**GOOD, "product_id": 0}, False),
    ("amount zero", {**GOOD, "amount": 0}, False),
    ("review_count zero", {**GOOD, "review_count": 0}, False),
    # Other bad data
    ("review_count above 5", {**GOOD, "review_count": 6}, False),
    ("amount as text", {**GOOD, "amount": "abc"}, False),
    ("amount with decimals", {**GOOD, "amount": 14.99}, False),
    ("description empty", {**GOOD, "description": ""}, False),
    ("description missing", {k: v for k, v in GOOD.items() if k != "description"}, False),
]


def run_tests():
    passed = 0
    for name, data, should_be_valid in TEST_CASES:
        try:
            product = AmazonProduct(**data)
            result = f"valid -> {product.model_dump()}"
            is_valid = True
        except ValidationError as e:
            error = e.errors()[0]
            result = f"invalid -> {error['loc'][0]}: {error['msg']}"
            is_valid = False

        ok = is_valid == should_be_valid
        passed += ok
        print(f"[{'PASS' if ok else 'FAIL'}] {name}: {result}")

    print(f"\n{passed}/{len(TEST_CASES)} tests passed")


if __name__ == "__main__":
    run_tests()
