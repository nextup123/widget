const rclnodejs = require('rclnodejs');

let node;
let client;

async function initRos() {
    await rclnodejs.init();

    node = new rclnodejs.Node('mode_toggle_node');

    client = node.createClient(
        'ethercat_msgs/srv/SetSdo',
        '/ethercat_manager/set_sdo'
    );

    console.log('Waiting for /ethercat_manager/set_sdo...');
    while (!client.waitForService(1000)) {}

    console.log('Connected to SetSdo service.');

    node.createSubscription(
        'std_msgs/msg/String',
        '/change_mode',
        (msg) => {

            const mode = parseInt(msg.data, 10);

            let value;

            switch (mode) {
                case 8:
                    value = 400;
                    console.log('Received JOG command');
                    break;

                case 9:
                    value = 800;
                    console.log('Received AUTO command');
                    break;

                default:
                    console.log(`Ignoring message: ${msg.data}`);
                    return;
            }

            const request = {
                master_id: 0,
                slave_position: 0,
                sdo_index: 0x200A,
                sdo_subindex: 0x09,
                sdo_data_type: 'int16',
                sdo_value: String(value)
            };

            client.sendRequest(request, (response) => {
                if (response.success) {
                    console.log(`Successfully wrote ${value}`);
                } else {
                    console.error(
                        `Failed: ${response.sdo_return_message}`
                    );
                }
            });

        }
    );

    rclnodejs.spin(node);

    console.log('Listening on /change_mode');
}

function shutdown() {
    if (node) {
        node.destroy();
    }

    rclnodejs.shutdown();
}

function setMode(value) {
    return new Promise((resolve, reject) => {

        const request = {
            master_id: 0,
            slave_position: 0,
            sdo_index: 0x200A,
            sdo_subindex: 0x09,
            sdo_data_type: 'int16',
            sdo_value: String(value)
        };

        client.sendRequest(request, (response) => {
            resolve(response);
        });

    });
}

module.exports = {
    initRos,
    shutdown,
    setMode
};