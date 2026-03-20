from alembic import op
import sqlalchemy as sa
from datetime import datetime, date

# revision identifiers, used by Alembic.
revision = '001_initial'
down_revision = None
branch_labels = None
depends_on = None

def upgrade():
    # Create plants table
    op.create_table(
        'plants',
        sa.Column('id', sa.Integer, primary_key=True, autoincrement=True),
        sa.Column('name', sa.String(128), nullable=False),
        sa.Column('location', sa.String(128), nullable=False),
        sa.Column('created_at', sa.DateTime, nullable=False, default=datetime.utcnow),
    )
    op.create_index('ix_plants_id', 'plants', ['id'])
    op.create_index('ix_plants_name', 'plants', ['name'])

    # Create distribution_centers table
    op.create_table(
        'distribution_centers',
        sa.Column('id', sa.Integer, primary_key=True, autoincrement=True),
        sa.Column('name', sa.String(128), nullable=False),
        sa.Column('region', sa.String(128), nullable=False),
        sa.Column('created_at', sa.DateTime, nullable=False, default=datetime.utcnow),
    )
    op.create_index('ix_distribution_centers_id', 'distribution_centers', ['id'])
    op.create_index('ix_distribution_centers_name', 'distribution_centers', ['name'])

    # Create orders table
    op.create_table(
        'orders',
        sa.Column('id', sa.Integer, primary_key=True, autoincrement=True),
        sa.Column('plant_id', sa.Integer, sa.ForeignKey('plants.id', ondelete='CASCADE', onupdate='CASCADE'), nullable=False),
        sa.Column('distribution_center_id', sa.Integer, sa.ForeignKey('distribution_centers.id', ondelete='CASCADE', onupdate='CASCADE'), nullable=False),
        sa.Column('units_shipped', sa.Integer, nullable=False),
        sa.Column('order_date', sa.Date, nullable=False),
        sa.Column('status', sa.String(32), nullable=False),
        sa.Column('delivery_date', sa.Date, nullable=True),
        sa.Column('created_at', sa.DateTime, nullable=False, default=datetime.utcnow),
    )
    op.create_index('ix_orders_id', 'orders', ['id'])
    op.create_index('ix_orders_plant_id', 'orders', ['plant_id'])
    op.create_index('ix_orders_distribution_center_id', 'orders', ['distribution_center_id'])
    op.create_index('ix_orders_status', 'orders', ['status'])
    op.create_index('ix_orders_order_date', 'orders', ['order_date'])

    # Seed data for plants
    plants = [
        {'name': 'Planta Norte', 'location': 'Monterrey'},
        {'name': 'Planta Sur', 'location': 'Ciudad de México'},
        {'name': 'Planta Este', 'location': 'Guadalajara'},
    ]
    now = datetime.utcnow()
    for plant in plants:
        op.execute(
            sa.text(
                """
                INSERT INTO plants (name, location, created_at)
                VALUES (:name, :location, :created_at)
                """
            ),
            {**plant, 'created_at': now}
        )

    # Seed data for distribution centers
    dcs = [
        {'name': 'CD Centro', 'region': 'Centro'},
        {'name': 'CD Norte', 'region': 'Norte'},
        {'name': 'CD Occidente', 'region': 'Occidente'},
    ]
    for dc in dcs:
        op.execute(
            sa.text(
                """
                INSERT INTO distribution_centers (name, region, created_at)
                VALUES (:name, :region, :created_at)
                """
            ),
            {**dc, 'created_at': now}
        )

    # Seed data for orders
    # Get plant and dc ids
    conn = op.get_bind()
    plant_ids = [row[0] for row in conn.execute(sa.text('SELECT id FROM plants ORDER BY id')).fetchall()]
    dc_ids = [row[0] for row in conn.execute(sa.text('SELECT id FROM distribution_centers ORDER BY id')).fetchall()]
    orders = [
        {
            'plant_id': plant_ids[0],
            'distribution_center_id': dc_ids[0],
            'units_shipped': 100,
            'order_date': date(2024, 5, 1),
            'status': 'delivered',
            'delivery_date': date(2024, 5, 3),
            'created_at': now
        },
        {
            'plant_id': plant_ids[1],
            'distribution_center_id': dc_ids[1],
            'units_shipped': 150,
            'order_date': date(2024, 5, 2),
            'status': 'in_transit',
            'delivery_date': None,
            'created_at': now
        },
        {
            'plant_id': plant_ids[2],
            'distribution_center_id': dc_ids[2],
            'units_shipped': 200,
            'order_date': date(2024, 5, 3),
            'status': 'pending',
            'delivery_date': None,
            'created_at': now
        },
        {
            'plant_id': plant_ids[0],
            'distribution_center_id': dc_ids[1],
            'units_shipped': 120,
            'order_date': date(2024, 4, 28),
            'status': 'delivered',
            'delivery_date': date(2024, 4, 30),
            'created_at': now
        },
        {
            'plant_id': plant_ids[1],
            'distribution_center_id': dc_ids[2],
            'units_shipped': 80,
            'order_date': date(2024, 4, 29),
            'status': 'delivered',
            'delivery_date': date(2024, 5, 1),
            'created_at': now
        },
    ]
    for order in orders:
        op.execute(
            sa.text(
                """
                INSERT INTO orders (plant_id, distribution_center_id, units_shipped, order_date, status, delivery_date, created_at)
                VALUES (:plant_id, :distribution_center_id, :units_shipped, :order_date, :status, :delivery_date, :created_at)
                """
            ),
            order
        )

def downgrade():
    op.drop_index('ix_orders_order_date', table_name='orders')
    op.drop_index('ix_orders_status', table_name='orders')
    op.drop_index('ix_orders_distribution_center_id', table_name='orders')
    op.drop_index('ix_orders_plant_id', table_name='orders')
    op.drop_index('ix_orders_id', table_name='orders')
    op.drop_table('orders')
    op.drop_index('ix_distribution_centers_name', table_name='distribution_centers')
    op.drop_index('ix_distribution_centers_id', table_name='distribution_centers')
    op.drop_table('distribution_centers')
    op.drop_index('ix_plants_name', table_name='plants')
    op.drop_index('ix_plants_id', table_name='plants')
    op.drop_table('plants')
